#!/usr/bin/perl
# Minimal static file server: perl serve.pl <root> <port>
use strict; use warnings; use IO::Socket::INET;
my ($root, $port) = @ARGV;
my %mt = (html=>'text/html; charset=utf-8', css=>'text/css', js=>'application/javascript', png=>'image/png',
  jpg=>'image/jpeg', jpeg=>'image/jpeg', gif=>'image/gif', svg=>'image/svg+xml', webp=>'image/webp',
  woff=>'font/woff', woff2=>'font/woff2', ttf=>'font/ttf', eot=>'application/vnd.ms-fontobject', ico=>'image/x-icon', json=>'application/json');
my $s = IO::Socket::INET->new(LocalAddr=>'127.0.0.1', LocalPort=>$port, Listen=>20, ReuseAddr=>1) or die $!;
print "listening on $port\n";
while (my $c = $s->accept) {
  my $req = <$c> // ''; while (my $l = <$c>) { last if $l =~ /^\r?\n$/ }
  my ($path) = $req =~ m{^GET\s+(\S+)};
  $path //= '/'; $path =~ s/[?#].*//; $path =~ s/%([0-9A-Fa-f]{2})/chr hex $1/ge;
  $path =~ s{\.\.}{}g;
  my $f = "$root$path"; $f .= 'index.html' if -d $f && $f =~ m{/$};
  if (-d $f) { print $c "HTTP/1.0 301 Moved\r\nLocation: $path/\r\n\r\n"; close $c; next }
  if (open my $fh, '<:raw', $f) {
    local $/; my $d = <$fh>; my ($e) = $f =~ /\.(\w+)$/;
    print $c "HTTP/1.0 200 OK\r\nContent-Type: " . ($mt{lc($e // '')} // 'application/octet-stream') . "\r\nContent-Length: " . length($d) . "\r\n\r\n$d";
  } else { print $c "HTTP/1.0 404 Not Found\r\nContent-Length: 9\r\n\r\nNot found" }
  close $c;
}
