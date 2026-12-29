<?php
/**
 * Applies payload.json to the live posts. Run with WP-CLI, PHP 8.1+, from the site folder:
 *   wp eval-file apply.php <package folder> [go]      (without "go" it only reports)
 * A post whose text changed since the export is skipped. Old values are kept in rollback.json.
 */
[$dir, $go] = [$args[0], ($args[1] ?? '') === 'go'];
require_once ABSPATH . 'wp-admin/includes/image.php';
require_once ABSPATH . 'wp-admin/includes/file.php';
require_once ABSPATH . 'wp-admin/includes/media.php';
$rollback_file = "$dir/rollback.json";
$rollback = is_file($rollback_file) ? json_decode(file_get_contents($rollback_file), true) : [];
foreach (json_decode(file_get_contents("$dir/payload.json"), true) as $item) {
    $id = $item['id'];
    $post = get_post($id);
    if (get_post_meta($id, '_loa_poster_file', true) === $item['file']) {
        echo "$id done already\n";
        continue;
    }
    if (!$post || $post->post_status !== 'publish' || md5($post->post_content) !== $item['md5']) {
        echo "$id SKIPPED: text differs from the export\n";
        continue;
    }
    $file = "$dir/posters/{$item['file']}";
    if (!is_file($file)) {
        echo "$id SKIPPED: poster missing\n";
        continue;
    }
    if (!$go) {
        echo "$id ok" . ($item['title'] ? ' +title' : '') . ($item['content'] ? ' +content' : '') . "\n";
        continue;
    }
    $rollback[$id] = ['title' => $post->post_title, 'excerpt' => $post->post_excerpt, 'content' => $post->post_content, 'thumbnail' => (int) get_post_thumbnail_id($id), 'seo_title' => get_post_meta($id, 'loa_seo_title', true), 'seo_description' => get_post_meta($id, 'loa_seo_description', true), 'focus_keyword' => get_post_meta($id, 'loa_focus_keyword', true)];
    file_put_contents($rollback_file, wp_json_encode($rollback));
    $tmp = wp_tempnam($item['file']);
    copy($file, $tmp);
    $image = media_handle_sideload(['name' => $item['file'], 'tmp_name' => $tmp], $id, $item['alt']);
    if (is_wp_error($image)) {
        echo "$id FAILED image: " . $image->get_error_message() . "\n";
        continue;
    }
    update_post_meta($image, '_wp_attachment_image_alt', $item['alt']);
    set_post_thumbnail($id, $image);
    $update = ['ID' => $id, 'post_excerpt' => $item['seo_description']];
    if ($item['title']) {
        $update['post_title'] = $item['title'];
    }
    if ($item['content']) {
        $update['post_content'] = $item['content'];
    }
    $result = wp_update_post(wp_slash($update), true);
    if (is_wp_error($result)) {
        echo "$id FAILED: " . $result->get_error_message() . "\n";
        continue;
    }
    foreach (['loa_seo_title' => 'seo_title', 'loa_seo_description' => 'seo_description', 'loa_focus_keyword' => 'focus_keyword'] as $key => $field) {
        update_post_meta($id, $key, wp_slash($item[$field]));
    }
    update_post_meta($id, '_loa_poster_file', $item['file']);
    clean_post_cache($id);
    $same = $item['content'] === null || get_post($id)->post_content === $item['content'];
    echo "$id updated, poster $image" . ($same ? '' : ' WARNING: stored text differs') . "\n";
}
echo "end\n";
