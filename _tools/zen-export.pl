#!/usr/bin/perl
# Export a zentemplates.com WordPress demo as a fully static, self-contained site.
# Usage: perl zen-export.pl <site-slug> <out-root> <cache-dir> <js-template>
use strict;
use warnings;
use HTTP::Tiny;
use Digest::MD5 qw(md5_hex);
use File::Path qw(make_path);
use File::Basename qw(dirname);

my ($SITE, $OUTROOT, $CACHE, $JSTPL) = @ARGV;
die "usage" unless $SITE && $OUTROOT && $CACHE && $JSTPL;
my @ALL_SITES = qw(zenearthpro zenwaterpro zenfirepro zenskypro zenwindpro zenlifepro
                   zenetherpro zengardenweddingpro zenofficepro zenmacramepro
                   zencoffeepro zenbeachhotelpro);
my %ALL = map { $_ => 1 } @ALL_SITES;

my $BASE = "https://zentemplates.com/themepreview/$SITE/";
my $OUT  = "$OUTROOT/$SITE";
my $UA   = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
my $http = HTTP::Tiny->new(agent => $UA, timeout => 60, max_redirect => 6, verify_SSL => 0);
my $MAXPAGES = 1500;
make_path($OUT, "$CACHE/$SITE");

sub logmsg { print STDERR "[$SITE] @_\n" }

sub fetch {
    my ($url) = @_;
    for my $try (1..3) {
        my $r = $http->get($url);
        return $r if $r->{success} || ($r->{status} >= 400 && $r->{status} < 500 && $r->{status} != 429);
        sleep $try * 2;
    }
    return { success => 0, status => 599 };
}

sub write_file {
    my ($path, $data) = @_;
    make_path(dirname($path));
    open my $fh, '>:raw', $path or die "write $path: $!";
    print $fh $data;
    close $fh;
}

sub relpath {
    my ($fromdir, $to) = @_;
    my @f = grep { length && $_ ne '.' } split m{/}, $fromdir;
    my @t = split m{/}, $to;
    while (@f && @t > 1 && $f[0] eq $t[0]) { shift @f; shift @t }
    return ('../' x @f) . join('/', @t);
}

sub sanitize {
    my ($p) = @_;
    $p =~ s/%([0-9A-Fa-f]{2})/chr(hex($1))/ge;
    $p =~ s{[^A-Za-z0-9._\-/]}{_}g;
    $p =~ s{/{2,}}{/}g;
    $p =~ s{(^|/)\.\.?(?=/|$)}{$1_}g;
    return $p;
}

sub resolve {
    my ($base, $ref) = @_;
    return $ref if $ref =~ m{^[a-z]+:}i;
    my ($scheme, $host) = $base =~ m{^(https?):(//[^/]+)};
    return "$scheme:$ref" if $ref =~ m{^//};
    return "$scheme:$host$ref" if $ref =~ m{^/};
    (my $dir = $base) =~ s{[?#].*$}{};
    $dir =~ s{[^/]*$}{};
    my $u = $dir . $ref;
    my ($pre, $path, $rest) = $u =~ m{^(https?://[^/]+)(/[^?#]*)(.*)$};
    my @out;
    for my $seg (split m{/}, $path, -1) {
        if ($seg eq '..') { pop @out if @out > 1 } elsif ($seg ne '.') { push @out, $seg }
    }
    my $p = join('/', @out);
    $p = "/$p" unless $p =~ m{^/};
    return $pre . $p . $rest;
}

my $ASSET_EXT = qr/\.(?:jpe?g|png|gif|webp|avif|svg|ico|bmp|css|js|mjs|woff2?|ttf|eot|otf|mp4|webm|ogg|mp3|wav|pdf|json|xml|txt|zip|map)$/i;
my $IMG_EXT   = qr/\.(?:jpe?g|png|gif|webp|avif|svg|ico|bmp|woff2?|ttf|eot|otf|mp4|webm|mp3)$/i;
my %ASSET_HOSTS = map { $_ => 1 } qw(images.unsplash.com fonts.googleapis.com fonts.gstatic.com
    maxcdn.bootstrapcdn.com stackpath.bootstrapcdn.com cdnjs.cloudflare.com use.fontawesome.com
    secure.gravatar.com 0.gravatar.com 1.gravatar.com 2.gravatar.com www.gravatar.com
    i0.wp.com i1.wp.com i2.wp.com cdn.jsdelivr.net unpkg.com code.jquery.com ajax.googleapis.com
    tishonator.github.io);

my %CT_EXT = ('image/jpeg' => 'jpg', 'image/png' => 'png', 'image/gif' => 'gif', 'image/webp' => 'webp',
    'image/svg+xml' => 'svg', 'image/avif' => 'avif', 'text/css' => 'css', 'application/javascript' => 'js',
    'text/javascript' => 'js', 'font/woff2' => 'woff2', 'font/woff' => 'woff', 'font/ttf' => 'ttf');

# ---------------- assets ----------------
my %asset_local;    # abs url (no fragment) -> local path relative to site root
my @failed;

sub site_rel { # absolute url under our site -> (path, query) or undef
    my ($u) = @_;
    return unless $u =~ m{^https?://(?:www\.)?zentemplates\.com/themepreview/\Q$SITE\E(/[^?#]*)?(\?[^#]*)?}i;
    my ($p, $q) = ($1, $2);
    $p = '/' unless defined $p;
    $p =~ s{^/}{};
    return ($p, defined $q ? substr($q, 1) : '');
}

sub asset {
    my ($url) = @_;
    $url =~ s/#.*$//;
    $url =~ s/&amp;|&#0?38;/&/g;
    $url = "https:$url" if $url =~ m{^//};
    return $asset_local{$url} if exists $asset_local{$url};

    my ($local, $q);
    my ($sp, $sq) = site_rel($url);
    if (defined $sp) {
        $local = "assets/" . sanitize($sp);
        $q = $sq;
    } else {
        my ($host, $path, $query) = $url =~ m{^https?://([^/?#]+)([^?#]*)(?:\?(.*))?$};
        return '#' unless $host;
        $path = '/index' if $path eq '' || $path eq '/';
        $path .= 'index' if $path =~ m{/$};
        $local = "assets/external/" . lc($host) . sanitize($path);
        $q = $query // '';
    }
    # Version / size query → hash suffix (only where it changes the content)
    my $is_img = $local =~ $IMG_EXT;
    if ($q ne '' && !($is_img && defined $sp)) {
        my $h = substr(md5_hex($q), 0, 8);
        if ($local =~ m{^(.*?)(\.[A-Za-z0-9]{1,5})$} && $local !~ m{/[^/.]*$}) {
            $local = "$1_$h$2";
        } else {
            $local .= "_$h";
        }
    }
    $asset_local{$url} = $local;   # reserve before recursion

    my $file = "$OUT/$local";
    if ($ENV{REUSE}) {
        my $ac = "$CACHE/$SITE/assets/" . md5_hex($url);
        if (-e $ac) {
            my $data = do { local $/; open my $fh, '<:raw', $ac or die; <$fh> };
            my ($ct, $loc, $body) = split /\n/, $data, 3;
            $asset_local{$url} = $local = $loc;
            $body = process_css($body, $url, $local) if $ct eq 'text/css' || $local =~ /\.css$/;
            write_file("$OUT/$local", $body);
            return $local;
        }
    }
    my $r = fetch($url);
    if (!$r->{success} && $url =~ /^(.*)-\d+x\d+(\.(?:jpe?g|png|gif|webp))$/i) {
        # WordPress thumbnail size missing on the server -> use the full-size original
        my $r2 = fetch("$1$2");
        $r = $r2 if $r2->{success};
    }
    if (!$r->{success}) {
        push @failed, "$r->{status} $url";
        return $local;
    }
    my $ct = lc(($r->{headers}{'content-type'} // '') =~ s/;.*//r);
    if ($local !~ m{\.[A-Za-z0-9]{2,5}$} && $CT_EXT{$ct}) {
        $local .= ".$CT_EXT{$ct}";
        $asset_local{$url} = $local;
        $file = "$OUT/$local";
    }
    my $body = $r->{content};
    write_file("$CACHE/$SITE/assets/" . md5_hex($url), "$ct\n$local\n$body");
    if ($ct eq 'text/css' || $local =~ /\.css$/) {
        $body = process_css($body, $r->{url} || $url, $local);
    }
    write_file($file, $body);
    return $local;
}

sub process_css {
    my ($css, $cssurl, $csslocal) = @_;
    my $dir = dirname($csslocal);
    $css =~ s{^[ \t]*(?:Theme|Author|Plugin) URI:[^\n]*zentemplates[^\n]*\n}{}gmi;
    my $fix = sub {
        my ($ref) = @_;
        return $ref if $ref =~ /^(?:data:|#|about:)/i || $ref eq '';
        my ($frag) = $ref =~ /(#.*)$/;
        my $abs = resolve($cssurl, $ref);
        if ($abs =~ m{zentemplates\.com}i && !defined((site_rel($abs))[0])) { return '#' }
        my $loc = asset($abs);
        return relpath($dir, $loc) . ($frag && $frag =~ /iefix|svg|#[A-Za-z]/ ? $frag : '');
    };
    $css =~ s{url\(\s*(['"]?)([^'")]+?)\1\s*\)}{ my ($q, $r) = ($1, $2); "url($q" . $fix->($r) . "$q)" }ge;
    $css =~ s{\@import\s+(['"])([^'"]+)\1}{ my ($q, $r) = ($1, $2); "\@import $q" . $fix->($r) . $q }ge;
    return $css;
}

# ---------------- pages ----------------
my %page_local;     # canonical page url -> local html path
my %alias;          # requested url -> canonical url
my @queue;
my %seen;

sub norm_page {  # absolute site url -> canonical page url or undef
    my ($u) = @_;
    $u =~ s/&amp;|&#0?38;/&/g;
    my ($p, $q) = site_rel($u);
    return unless defined $p;
    return if $p =~ m{^(?:wp-admin|wp-json|wp-content|wp-includes|wp-login|xmlrpc)}i;
    return if $p =~ m{(?:^|/)(?:feed|trackback|embed|amp)(?:/|$)}i;
    return if $p =~ m{\.php$}i || $p =~ $ASSET_EXT;
    return if $p =~ m{^comments/};
    return if $q =~ /(?:^|&)(?:s|add-to-cart|remove_item|replytocom|wc-ajax|p|page_id|attachment_id|preview)=/;
    $p .= '/' if $p ne '' && $p !~ m{/$};
    return "$BASE$p";
}

sub page_path {
    my ($canon) = @_;
    my ($p) = site_rel($canon);
    $p = sanitize($p);
    return $p eq '' ? 'index.html' : "${p}index.html";
}

sub enqueue {
    my ($u) = @_;
    my $c = norm_page($u) or return;
    return if $seen{$c}++;
    push @queue, $c;
}

my $SITE_RE = qr{(?<![\w.\-%])((?:https?:)?\\?/\\?/(?:www\.)?zentemplates\.com)?(\\?/themepreview\\?/\Q$SITE\E)(?=[\\/"'\s?#<>)&,;]|$)([^"'\s<>)]*)}i;

sub cache_file { my ($u) = @_; return "$CACHE/$SITE/" . md5_hex($u) . ".html" }

sub crawl {
    enqueue($BASE);
    while (my $u = shift @queue) {
        last if keys(%page_local) >= $MAXPAGES;
        my $r = fetch($u);
        next unless $r->{success};
        my $ct = $r->{headers}{'content-type'} // '';
        next unless $ct =~ m{text/html};
        my $final = $r->{url} || $u;
        my $canon = norm_page($final);
        next unless $canon;
        $alias{$u} = $canon;
        next if $page_local{$canon};
        $seen{$canon} = 1;
        $page_local{$canon} = page_path($canon);
        write_file(cache_file($canon), $r->{content});
        my $html = $r->{content};
        while ($html =~ /$SITE_RE/g) {
            my $full = "https://zentemplates.com/themepreview/$SITE" . ($3 // '');
            $full =~ s{\\/}{/}g;
            $full =~ s/(&quot;|&#0?39;|&apos;).*$//;
            $full =~ s/\\+$//;
            enqueue($full);
        }
        logmsg("pages: " . scalar(keys %page_local) . " queue: " . scalar(@queue)) if keys(%page_local) % 25 == 0;
    }
}

# Real cart / checkout markup (with an item) so the static JS can clone the theme's own rows
sub fetch_cart_pages {
    my $pid;
    for my $c (keys %page_local) {
        my $h = do { local $/; open my $fh, '<:raw', cache_file($c) or next; <$fh> };
        if ($h =~ /add-to-cart=(\d+)/) { $pid = $1; last }
    }
    return unless $pid;
    my $jar = "$CACHE/$SITE/cookies.txt";
    unlink $jar;
    my @c = ('curl', '-s', '-L', '-A', $UA, '-c', $jar, '-b', $jar);
    system(@c, '-o', '/dev/null', "$BASE?add-to-cart=$pid");
    for my $slug (qw(cart checkout)) {
        my $url = "$BASE$slug/";
        my $html = `curl -s -L -A "$UA" -c "$jar" -b "$jar" "$url"`;
        next unless $html && $html =~ /woocommerce/;
        next if $slug eq 'checkout' && $html !~ /woocommerce-checkout/;
        $page_local{$url} = page_path($url);
        $seen{$url} = 1;
        write_file(cache_file($url), $html);
        logmsg("captured $slug with product $pid");
    }
}

# ---------------- rewriting ----------------
my %titles;

sub rewrite_page {
    my ($canon) = @_;
    my $local = $page_local{$canon};
    my $dir = dirname($local); $dir = '' if $dir eq '.';
    my $html = do { local $/; open my $fh, '<:raw', cache_file($canon) or return; <$fh> };

    # --- strip junk ---
    $html =~ s{<link\b[^>]*\brel=["']?(?:alternate|EditURI|https://api\.w\.org/|canonical|shortlink|pingback|dns-prefetch|preconnect|wlwmanifest|profile)["']?[^>]*>\s*}{}gi;
    $html =~ s{<script\b[^>]*>(?:(?!</script>).)*?(?:googletagmanager|gtag\(|google-analytics|wpemojiSettings|wp-emoji|_wpemojiSettings)(?:(?!</script>).)*?</script>\s*}{}gsi;
    $html =~ s{<script\b[^>]*(?:googletagmanager|wp-emoji)[^>]*>\s*</script>\s*}{}gi;
    $html =~ s{<script\b[^>]*type=["']speculationrules["'][^>]*>.*?</script>\s*}{}gsi;
    $html =~ s{<script\b[^>]*\bid=["'](?:wc-add-to-cart|wc-cart-fragments|wc-order-attribution|sourcebuster|wc-checkout|wc-cart|wc-add-to-cart-variation-NO)-js["'][^>]*>\s*</script>\s*}{}gi;
    # footer credit
    $html =~ s{\s*(?:by|from|by:)?\s*<a\b[^>]*href=["']https?://(?:www\.)?zentemplates\.com/?["'][^>]*>\s*zentemplates(?:\.com)?\s*</a>}{}gi;
    # srcset / sizes on images (src is kept and downloaded)
    $html =~ s{(<img\b[^>]*?)\s+(?:srcset|sizes)=(["'])[^"']*\2}{$1}gi for 1..2;

    # --- site URLs ---
    $html =~ s{$SITE_RE}{ rewrite_site_url($1, $2, $3, $dir) }ge;

    # --- other zentemplates urls ---
    $html =~ s{(?<![\w.\-])(?:https?:)?\\?/\\?/(?:www\.)?zentemplates\.com((?:\\?/[^"'\s<>)]*)?)}{ other_zen($1, $dir) }gei;
    $html =~ s{(href=["'])[^"']*zentemplates[^"']*(["'])}{$1#$2}gi;

    # --- external assets ---
    $html =~ s{(?<![\w.\-])((?:https?:)?//([A-Za-z0-9.\-]+\.[A-Za-z]{2,})(/[^"'\s<>)]*)?)}{ ext_url($1, $2, $3 // '', $dir) }ge;

    # --- static demo script ---
    my $js = relpath($dir, 'assets/static-demo.js');
    $html =~ s{</body>}{<script src="$js"></script>\n</body>}i;

    if ($html =~ m{<title>(.*?)</title>}s) {
        my $t = $1;
        $t =~ s/\s*(?:&#8211;|&#8212;|–|—|\||&raquo;|»)\s*[^–—|»]*$//;
        $t =~ s/^\s+|\s+$//g;
        $titles{$local} = $t if $t ne '';
    }
    write_file("$OUT/$local", $html);
}

sub rewrite_site_url {
    my ($pre, $mid, $tail, $dir) = @_;
    $tail //= '';
    my $leftover = '';
    if ($tail =~ /^(.*?)(&quot;|&#0?39;|&apos;)(.*)$/s) { ($tail, $leftover) = ($1, "$2$3") }
    if ($tail =~ s/((?:\\(?!\/))+)$//) { $leftover = $1 . $leftover }
    my $orig = ($pre // '') . $mid . $tail;
    my $esc = $orig =~ m{\\/};
    (my $plain = $tail) =~ s{\\/}{/}g;
    my $abs = "https://zentemplates.com/themepreview/$SITE$plain";
    my $frag = $abs =~ s/(#.*)$// ? $1 : '';
    my ($p, $q) = site_rel($abs);
    $q =~ s/&amp;|&#0?38;/&/g if defined $q;
    my $out;
    if ($p =~ m{^(?:wp-content|wp-includes)/} || $p =~ $ASSET_EXT) {
        $out = relpath($dir, asset($abs));
    } elsif ($p =~ m{^(?:wp-admin|wp-json|xmlrpc|wp-login)} || ($q // '') =~ /(?:^|&)(?:wc-ajax|add-to-cart|remove_item|replytocom|s)=/ ) {
        $out = '#';
    } else {
        my $c = norm_page($abs);
        $c = $alias{$c} if $c && $alias{$c};
        if ($c && $page_local{$c}) {
            $out = relpath($dir, $page_local{$c}) . $frag;
        } else {
            $out = '#';
        }
    }
    $out =~ s{/}{\\/}g if $esc;
    return $out . $leftover;
}

sub other_zen {
    my ($path, $dir) = @_;
    (my $p = $path) =~ s{\\/}{/}g;
    if ($p =~ m{^/themepreview/([a-z0-9\-]+)/?$}i && $ALL{lc $1}) {
        return relpath($dir, "../" . lc($1) . "/index.html") =~ s{^}{}r;
    }
    return '#';
}

sub ext_url {
    my ($url, $host, $path, $dir) = @_;
    my $leftover = '';
    if ($url =~ /^(.*?)(&quot;|&#0?39;|&apos;)(.*)$/s) { ($url, $leftover) = ($1, "$2$3"); ($path) = $url =~ m{//[^/]+(/.*)?$}; $path //= ''; }
    if ($url =~ s/(\\+)$//) { $leftover = $1 . $leftover; ($path) = $url =~ m{//[^/]+(/.*)?$}; $path //= ''; }
    return $url . $leftover if $url =~ m{\\/};
    $host = lc $host;
    return $url . $leftover if $host =~ /zentemplates\.com$/;
    (my $pathonly = $path) =~ s/[?#].*$//;
    my $want = $ASSET_HOSTS{$host} || $pathonly =~ $IMG_EXT || $pathonly =~ /\.(?:css|js)$/i;
    return $url . $leftover unless $want;
    return $url . $leftover if $host =~ /(?:youtube|vimeo|google\.com|facebook|twitter|instagram|pinterest\.com$|linkedin)/ && $pathonly !~ $IMG_EXT;
    return $url . $leftover if $host eq 'fonts.googleapis.com' && $pathonly eq '';
    return $url . $leftover if $host eq 'fonts.gstatic.com' && $pathonly eq '';
    return relpath($dir, asset($url)) . $leftover;
}

# ---------------- run ----------------
my $manifest = "$CACHE/$SITE/pages.tsv";
if ($ENV{REUSE} && -e $manifest) {
    open my $fh, '<', $manifest or die;
    while (<$fh>) {
        chomp;
        my ($k, $a, $b) = split /\t/;
        if ($k eq 'P') { $page_local{$a} = $b } elsif ($k eq 'A') { $alias{$a} = $b }
    }
    logmsg("reusing cached crawl: " . scalar(keys %page_local) . " pages");
} else {
logmsg("crawling $BASE");
crawl();
fetch_cart_pages();
# 404 page
{
    my $r = $http->get("${BASE}this-page-does-not-exist-404/");
    if ($r->{content} && $r->{content} =~ /<html/i) {
        my $u = "${BASE}__404__/";
        $page_local{$u} = '404.html';
        write_file(cache_file($u), $r->{content});
    }
}
write_file($manifest, join('', (map { "P\t$_\t$page_local{$_}\n" } sort keys %page_local),
                                (map { "A\t$_\t$alias{$_}\n" } sort keys %alias)));
}
logmsg("pages: " . scalar(keys %page_local) . " — rewriting");
for my $c (sort keys %page_local) { rewrite_page($c) }

# static-demo.js with page index
{
    my $tpl = do { local $/; open my $fh, '<:raw', $JSTPL or die; <$fh> };
    my @idx;
    for my $l (sort keys %titles) {
        next if $l eq '404.html';
        my $t = $titles{$l};
        $t =~ s/\\/\\\\/g; $t =~ s/"/\\"/g;
        my $u = $l eq 'index.html' ? 'index.html' : $l;
        push @idx, qq(        { title: "$t", url: "$u" });
    }
    my $list = join(",\n", @idx);
    $tpl =~ s/\/\*__PAGE_INDEX__\*\//$list/;
    write_file("$OUT/assets/static-demo.js", $tpl);
}
write_file("$CACHE/$SITE/failed.txt", join("\n", @failed) . "\n");
logmsg("done: " . scalar(keys %page_local) . " pages, " . scalar(keys %asset_local) . " assets, " . scalar(@failed) . " failed");
