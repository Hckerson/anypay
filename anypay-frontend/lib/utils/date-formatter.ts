export const dateFormatter = (
    date: string,
    options: Intl.DateTimeFormatOptions,
    locale = "en",
) => {
    if (!date) return "";
    const dateObj = new Date(date);
    return isNaN(dateObj.getTime())
        ? date
        : new Intl.DateTimeFormat(locale, options).format(dateObj);
};
