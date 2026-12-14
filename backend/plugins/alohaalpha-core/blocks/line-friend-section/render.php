<?php
if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

$title = sanitize_text_field( $attributes['title'] ?? '' );
$qr_id = absint( $attributes['qrId'] ?? 0 );
$background_id = absint( $attributes['backgroundId'] ?? 0 );
$qr_html = '';
$background_html = '';

if ( alohaalpha_gallery_public_photo( $qr_id ) ) {
    $alt = sanitize_text_field( get_post_meta( $qr_id, '_wp_attachment_image_alt', true ) );
    $qr_html = wp_get_attachment_image( $qr_id, 'full', false, array(
        'alt'   => $alt ?: 'LINE友だち追加用QRコード',
        'sizes' => '(max-width: 304px) calc(100vw - 2rem), 272px',
    ) );
}
if ( alohaalpha_gallery_public_photo( $background_id ) ) {
    $background_html = wp_get_attachment_image( $background_id, 'full', false, array(
        'alt'   => '',
        'sizes' => '100vw',
    ) );
}
?>
<div <?php echo get_block_wrapper_attributes( array( 'hidden' => 'hidden' ) ); ?>>
    <span data-line-title><?php echo esc_html( $title ); ?></span>
    <?php if ( $qr_html ) : ?>
        <div data-line-image="qr"><?php echo $qr_html; ?></div>
    <?php endif; ?>
    <?php if ( $background_html ) : ?>
        <div data-line-image="background"><?php echo $background_html; ?></div>
    <?php endif; ?>
</div>
