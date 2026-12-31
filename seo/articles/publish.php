<?php
/** Creates one article with its pictures and PDF: wp eval-file publish.php <folder holding article.html, meta.json and files>. Stops if the address is taken. */
$dir = $args[0];
$meta = json_decode(file_get_contents("$dir/meta.json"), true);
if (get_page_by_path($meta['slug'], OBJECT, 'post')) { echo "already exists\n"; return; }
require_once ABSPATH . 'wp-admin/includes/image.php';
require_once ABSPATH . 'wp-admin/includes/file.php';
require_once ABSPATH . 'wp-admin/includes/media.php';
$id = wp_insert_post(['post_type' => 'post', 'post_status' => 'draft', 'post_title' => $meta['title'], 'post_name' => $meta['slug'], 'post_author' => $meta['author']], true);
if (is_wp_error($id)) { echo $id->get_error_message(), "\n"; return; }
$html = file_get_contents("$dir/article.html");
foreach ($meta['files'] as $key => $file) {
    $tmp = wp_tempnam($file['name']);
    copy("$dir/{$file['name']}", $tmp);
    $media = media_handle_sideload(['name' => $file['name'], 'tmp_name' => $tmp], $id, $file['alt'] ?? $file['title']);
    if (is_wp_error($media)) { echo "$key: ", $media->get_error_message(), "\n"; wp_delete_post($id, true); return; }
    if (isset($file['alt'])) { update_post_meta($media, '_wp_attachment_image_alt', $file['alt']); }
    if ($key === 'poster') { set_post_thumbnail($id, $media); continue; }
    if ($key === 'pdf') { $html = str_replace('PDFLINK', wp_make_link_relative(wp_get_attachment_url($media)), $html); continue; }
    $src = esc_url(wp_get_attachment_image_url($media, 'large'));
    $html = str_replace('{{' . $key . '}}', "<!-- wp:image {\"id\":$media,\"sizeSlug\":\"large\",\"linkDestination\":\"none\"} -->\n<figure class=\"wp-block-image size-large\"><img src=\"$src\" alt=\"" . esc_attr($file['alt']) . "\" class=\"wp-image-$media\"/></figure>\n<!-- /wp:image -->", $html);
}
if (preg_match('/\{\{|PDFLINK/', $html)) { echo "unfilled placeholder, left as draft $id\n"; return; }
wp_set_post_categories($id, $meta['categories']);
wp_set_post_terms($id, $meta['tags'], 'post_tag');
foreach ($meta['meta'] as $k => $v) { update_post_meta($id, $k, wp_slash($v)); }
$done = wp_update_post(wp_slash(['ID' => $id, 'post_content' => $html, 'post_excerpt' => $meta['excerpt'], 'post_status' => 'publish', 'post_name' => $meta['slug']]), true);
echo is_wp_error($done) ? $done->get_error_message() : get_permalink($id) . ' ' . get_post_status($id), ' stored ', get_post($id)->post_content === $html ? 'exactly' : 'WITH CHANGES', "\n";
foreach ($meta['links'] as [$post_id, $old, $new]) {
    $p = get_post($post_id);
    if (substr_count($p->post_content, $old) !== 1) { echo "$post_id link skipped\n"; continue; }
    wp_update_post(wp_slash(['ID' => $post_id, 'post_content' => str_replace($old, $new, $p->post_content)]));
    echo "$post_id linked\n";
}
