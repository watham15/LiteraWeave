/**
 * @param {Record<string, number[]> | null | undefined} invertedIndex
 */
export function reconstructAbstract(invertedIndex) {
    if (!invertedIndex) return '';

    /** @type {string[]} */
    const words = [];

    for (const [word, positions] of Object.entries(invertedIndex)) {
        for (const position of positions) {
            words[position] = word;
        }
    }

    return words.join(' ');
}     