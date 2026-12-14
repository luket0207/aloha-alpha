<?php
if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

$allowed_answer = array(
    'p' => array(),
    'br' => array(),
    'strong' => array(),
    'b' => array(),
    'em' => array(),
    'i' => array(),
    'a' => array( 'href' => true, 'title' => true, 'target' => true, 'rel' => true ),
);
?>
<div <?php echo get_block_wrapper_attributes( array( 'hidden' => 'hidden' ) ); ?>>
    <?php foreach ( $attributes['entries'] ?? array() as $index => $entry ) :
        if ( ! is_array( $entry ) || ! is_string( $entry['question'] ?? null ) || ! is_string( $entry['answer'] ?? null ) ) {
            continue;
        }

        $question = trim( preg_replace( '/^Q\.\s*/iu', '', sanitize_text_field( $entry['question'] ) ) );
        $answer = wp_kses( wpautop( wp_kses( $entry['answer'], $allowed_answer ) ), $allowed_answer );
        $answer_text = html_entity_decode( wp_strip_all_tags( $answer ), ENT_QUOTES | ENT_HTML5, 'UTF-8' );
        if ( '' === $question || ! preg_match( '/[^\s\p{Z}\x{200B}\x{FEFF}]/u', $answer_text ) ) {
            continue;
        }

        $id = is_string( $entry['id'] ?? null ) ? sanitize_key( $entry['id'] ) : '';
        ?>
        <div data-faq-id="<?php echo esc_attr( $id ?: 'faq-' . $index ); ?>">
            <span class="aloha-faq-source__question"><?php echo esc_html( $question ); ?></span>
            <div class="aloha-faq-source__answer"><?php echo $answer; // Escaped by wp_kses above. ?></div>
        </div>
    <?php endforeach; ?>
</div>
