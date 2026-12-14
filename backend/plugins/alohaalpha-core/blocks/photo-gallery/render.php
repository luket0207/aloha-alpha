<?php
if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

$photos = $attributes['photos'] ?? array();
?>
<div <?php echo get_block_wrapper_attributes( array( 'hidden' => 'hidden' ) ); ?>>
    <?php foreach ( $photos as $index => $photo ) :
        if ( ! is_array( $photo ) ) {
            continue;
        }
        $reference = $photo['mediaId'] ?? 0;
        $media_id = is_numeric( $reference ) ? (int) $reference : 0;
        if ( ! alohaalpha_gallery_public_photo( $media_id ) ) {
            continue;
        }

        $image_attributes = array(
            'class'   => 'aloha-gallery-source',
            'loading' => 'lazy',
            'sizes'   => '(max-width: 1112px) calc(100vw - 2rem), 1080px',
        );
        if ( isset( $photo['alt'] ) && is_string( $photo['alt'] ) ) {
            $image_attributes['alt'] = sanitize_text_field( $photo['alt'] );
        }
        $image = wp_get_attachment_image( $media_id, 'full', false, $image_attributes );
        if ( ! $image ) {
            continue;
        }

        $thumb = wp_get_attachment_image_src( $media_id, 'thumbnail' );
        $key = alohaalpha_gallery_text( $photo['id'] ?? '' ) ?: 'photo-' . $index;
        $caption = alohaalpha_gallery_text( $photo['caption'] ?? '' );
        ?>
        <figure data-photo-id="<?php echo esc_attr( $key ); ?>">
            <?php echo $image; ?>
            <?php if ( $thumb ) : ?>
                <img class="aloha-gallery-thumbnail" src="<?php echo esc_url( $thumb[0] ); ?>" width="<?php echo esc_attr( $thumb[1] ); ?>" height="<?php echo esc_attr( $thumb[2] ); ?>" alt="" loading="lazy" />
            <?php endif; ?>
            <?php if ( '' !== $caption ) : ?>
                <figcaption><?php echo esc_html( $caption ); ?></figcaption>
            <?php endif; ?>
        </figure>
    <?php endforeach; ?>
</div>
