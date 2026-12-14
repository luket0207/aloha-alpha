<?php
if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

$videos = $attributes['videos'] ?? array();
?>
<div <?php echo get_block_wrapper_attributes( array( 'hidden' => 'hidden' ) ); ?>>
    <?php foreach ( $videos as $index => $video ) :
        if ( ! is_array( $video ) ) {
            continue;
        }
        $id = alohaalpha_gallery_youtube_id( $video['youtubeUrl'] ?? '' );
        $title = alohaalpha_gallery_text( $video['title'] ?? '' );
        if ( ! $id || '' === $title ) {
            continue;
        }
        $key = alohaalpha_gallery_text( $video['id'] ?? '' ) ?: 'video-' . $index;
        $description = alohaalpha_gallery_text( $video['description'] ?? '' );
        ?>
        <div data-video-id="<?php echo esc_attr( $id ); ?>" data-item-id="<?php echo esc_attr( $key ); ?>">
            <span data-video-title><?php echo esc_html( $title ); ?></span>
            <?php if ( '' !== $description ) : ?>
                <span data-video-description><?php echo esc_html( $description ); ?></span>
            <?php endif; ?>
        </div>
    <?php endforeach; ?>
</div>
