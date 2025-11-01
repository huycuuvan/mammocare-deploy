<?php
$url = 'https://www.facebook.com/watch/?ref=search&v=350891995884064&external_log_id=c772cd50-a0d5-4a44-8cc2-33d0edebbda3&q=b%E1%BA%AFt%20h%E1%BA%A3i%20s%E1%BA%A3n';
$context = [
    'http' => [
        'method' => 'GET',
        'header' => "User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/51.0.2704.47 Safari/537.36",
    ],
];

$context = stream_context_create($context);
$data = file_get_contents($url, false, $context);
$regex = '/hd_src_no_ratelimit:"([^"]+)"/';
if (preg_match($regex, $data, $match)) {
    echo $linkHD =  $match[1];
}
$regex = '/sd_src_no_ratelimit:"([^"]+)"/';
if (preg_match($regex, $data, $match)) {
    echo $linkSD =  $match[1];
}
$title = '';
if (preg_match('/h2 class="uiHeaderTitle"?[^>]+>(.+?)<\/h2>/', $data, $matches)) {
    $title = $matches[1];
} elseif (preg_match('/title id="pageTitle">(.+?)<\/title>/', $data, $matches)) {
    $title = $matches[1];
}
echo $videoTitle = html_entity_decode(strip_tags($title), ENT_QUOTES, 'UTF-8');