// Phone field mask "+38 (099) 999-99-99" (react-input-mask 2): "+38 (0" is fixed, so only the 9 digits after
// the 0 go into the slots. People type or paste the whole number – 0501234567, 380501234567,
// +38 (050) 123-45-67 – and the mask used to put the leading 0 / 380 into the slots (+38 (005) 012-34-56).
// `beforeMaskedValueChange` drops that leading 0 / 380. Ukrainian operator codes never start with 0,
// so a 0 in the first slot is always the number's own 0.
export const PHONE_MASK = '+38 (099) 999-99-99';

const PREFIX_LENGTH = '+38 (0'.length;

const format = (digits, maskOptions) => {
    const { mask, maskChar, permanents } = maskOptions;
    let value = '';
    let caret = 0;
    let next = 0;
    for (let i = 0; i < mask.length; i++) {
        if (permanents.includes(i)) {
            value += mask[i];
            continue;
        }
        if (next < digits.length) {
            value += digits[next++];
            caret = value.length;
        } else if (maskChar) {
            value += maskChar;
        } else {
            break;
        }
    }
    if (!maskChar) value = value.slice(0, Math.max(caret, PREFIX_LENGTH));
    return { value, caret: Math.max(caret, PREFIX_LENGTH) };
};

const stripPrefix = (digits) => {
    if (digits.startsWith('380')) return digits.slice(3);
    if (digits.startsWith('0')) return digits.slice(1);
    return digits;
};

export const fixPhonePrefix = (newState, oldState, userInput, maskOptions) => {
    // a whole number pasted (or autofilled): take it from what was entered, not from the truncated slots
    const pasted = (userInput || '').replace(/\D/g, '');
    if (pasted.length >= 9) {
        const { value, caret } = format(stripPrefix(pasted).slice(0, 9), maskOptions);
        return { value, selection: newState.selection && { start: caret, end: caret } };
    }
    // only while typing: a deletion or a re-render must not shift the digits
    if (!userInput) return newState;
    const slots = newState.value.slice(PREFIX_LENGTH).replace(/\D/g, '');
    const fixed = stripPrefix(slots);
    if (fixed === slots) return newState;
    const { value, caret } = format(fixed, maskOptions);
    return { value, selection: newState.selection && { start: caret, end: caret } };
};
