const EMAIL = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)+$/;

/** Text of an accepted length. An empty text passes only when min is 0. */
export const isText = (value: string, min: number, max = Infinity) => {
  const length = [...value].length;
  return length >= min && length <= max;
};

export const isEmail = (value: string, max = 190) => isText(value, 1, max) && EMAIL.test(value);

/** Empty, or a web address. */
export const isOptionalUrl = (value: string) => {
  if (value === '') return true;
  try {
    return value.length <= 255 && ['http:', 'https:'].includes(new URL(value).protocol);
  } catch {
    return false;
  }
};

/** Empty, or a whole number in the range. */
export const isOptionalInteger = (value: string, min: number, max = Infinity) => value === '' || (/^\d{1,15}$/.test(value) && Number(value) >= min && Number(value) <= max);
