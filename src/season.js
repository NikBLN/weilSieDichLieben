// The Christmas skin (hat on the logo, snow on the table header, falling
// flakes and a toy U8 in the header) is shown from December 1st to December 31st,
// in the local time of the device.
export const isChristmasSeason = (date = new Date()) => date.getMonth() === 11;
