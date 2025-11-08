const makeOrdinal = require('./makeOrdinal');
const isFinite = require('./isFinite');
const isSafeNumber = require('./isSafeNumber');

enum Scale {
    TEN = 10,
    ONE_HUNDRED = 100,
    ONE_THOUSAND = 1000,
    ONE_MILLION = 1000000,
    ONE_BILLION = 1000000000,           //         1.000.000.000 (9)
    ONE_TRILLION = 1000000000000,       //     1.000.000.000.000 (12)
    ONE_QUADRILLION = 1000000000000000 // 1.000.000.000.000.000 (15)

}
const MAX = 9007199254740992;             // 9.007.199.254.740.992 (15)

var LESS_THAN_TWENTY = [
    'zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
    'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'
];

var TENTHS_LESS_THAN_HUNDRED = [
    'zero', 'ten', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'
];

/**
 * Converts an integer into words.
 * If number is decimal, the decimals will be removed.
 * @example toWords(12) => 'twelve'
 * @param {number|string} number
 * @param {boolean} [asOrdinal] - Deprecated, use toWordsOrdinal() instead!
 * @returns {string}
 */
function toWords(number: (number | string), asOrdinal: boolean = false) {
    let words;
    const num = typeof number === 'string' ? parseInt(number, 10) : number;

    if (!isFinite(num)) {
        throw new TypeError(
            'Not a finite number: ' + number + ' (' + typeof number + ')'
        );
    }
    if (!isSafeNumber(num)) {
        throw new RangeError(
            'Input is not a safe number, it’s either too large or too small.'
        );
    }
    words = generateWords(num);
    return asOrdinal ? makeOrdinal(words) : words;
}

function generateWords(number: number, words: (string[] | undefined) = undefined): string {

    // We’re done
    if (number === 0) {
        return !words ? 'zero' : words.join(' ').replace(/,$/, '');
    }
    // First run
    if (!words) {
        words = [];
    }
    // If negative, prepend “minus”
    if (number < 0) {
        words.push('minus');
        number = Math.abs(number);
    }

    let remainder: number, word: string;

    if (number < 20) {
        remainder = 0;
        word = String(LESS_THAN_TWENTY[number]);

    } else if (number < Scale.ONE_HUNDRED) {
        remainder = number % Scale.TEN;
        word = String(TENTHS_LESS_THAN_HUNDRED[Math.floor(number / Scale.TEN)]);
        // In case of remainder, we need to handle it here to be able to add the “-”
        if (remainder) {
            word += '-' + LESS_THAN_TWENTY[remainder];
            remainder = 0;
        }

    } else if (number < Scale.ONE_THOUSAND) {
        remainder = number % Scale.ONE_HUNDRED;
        word = generateWords(Math.floor(number / Scale.ONE_HUNDRED)) + ' hundred';

    } else if (number < Scale.ONE_MILLION) {
        remainder = number % Scale.ONE_THOUSAND;
        word = generateWords(Math.floor(number / Scale.ONE_THOUSAND)) + ' thousand,';

    } else if (number < Scale.ONE_BILLION) {
        remainder = number % Scale.ONE_MILLION;
        word = generateWords(Math.floor(number / Scale.ONE_MILLION)) + ' million,';

    } else if (number < Scale.ONE_TRILLION) {
        remainder = number % Scale.ONE_BILLION;
        word = generateWords(Math.floor(number / Scale.ONE_BILLION)) + ' billion,';

    } else if (number < Scale.ONE_QUADRILLION) {
        remainder = number % Scale.ONE_TRILLION;
        word = generateWords(Math.floor(number / Scale.ONE_TRILLION)) + ' trillion,';

    } else if (number <= MAX) {
        remainder = number % Scale.ONE_QUADRILLION;
        word = generateWords(Math.floor(number / Scale.ONE_QUADRILLION)) +
        ' quadrillion,';
    } else {
        throw new Error("invalid number or string");
    }

    words.push(word);
    return generateWords(remainder, words);
}

module.exports = toWords;
