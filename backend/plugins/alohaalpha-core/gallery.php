<?php
/**
 * Public data adapters for the Video Gallery and Photo Gallery blocks.
 */

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

function alohaalpha_gallery_youtube_id( $input ) {
    if ( ! is_string( $input ) ) {
        return '';
    }

    $url = wp_parse_url( trim( $input ) );
    $scheme = strtolower( $url['scheme'] ?? '' );
    if ( ! in_array( $scheme, array( 'http', 'https' ), true )
        || isset( $url['user'] ) || isset( $url['pass'] ) || isset( $url['port'] ) ) {
        return '';
    }

    $host = strtolower( $url['host'] ?? '' );
    $path = rtrim( $url['path'] ?? '', '/' );
    $video_id = '';
    if ( 'youtu.be' === $host ) {
        $video_id = substr( $path, 1 );
    } elseif ( in_array( $host, array( 'youtube.com', 'www.youtube.com', 'm.youtube.com' ), true ) ) {
        if ( '/watch' === $path ) {
            parse_str( $url['query'] ?? '', $query );
            $video_id = $query['v'] ?? '';
        } elseif ( preg_match( '~^/(?:embed|shorts|live)/([^/]+)$~D', $path, $match ) ) {
            $video_id = $match[1];
        }
    } elseif ( in_array( $host, array( 'youtube-nocookie.com', 'www.youtube-nocookie.com' ), true )
        && preg_match( '~^/embed/([^/]+)$~D', $path, $match ) ) {
        $video_id = $match[1];
    }

    return is_string( $video_id ) && preg_match( '/^[A-Za-z0-9_-]{11}$/D', $video_id ) ? $video_id : '';
}

function alohaalpha_gallery_text( $value ) {
    return is_string( $value ) ? trim( sanitize_textarea_field( $value ) ) : '';
}

function alohaalpha_gallery_public_photo( $media_id ) {
    if ( ! $media_id || ! wp_attachment_is_image( $media_id ) || 'publish' !== get_post_status( $media_id ) ) {
        return false;
    }

    $parent = wp_get_post_parent_id( $media_id );
    return ! $parent || ( '' === (string) get_post_field( 'post_password', $parent, 'raw' )
        && 'publish' === get_post_status( $parent ) );
}
