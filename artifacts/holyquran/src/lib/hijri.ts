export function toHijri(date: Date) {
  let d = date.getDate();
  let m = date.getMonth() + 1;
  let y = date.getFullYear();

  let m1 = m;
  let y1 = y;
  if (m < 3) {
    y1 -= 1;
    m1 += 12;
  }
  let a = Math.floor(y1 / 100);
  let b = 2 - a + Math.floor(a / 4);
  
  if (y < 1583) b = 0;
  if (y === 1582) {
    if (m > 10) b = -10;
    if (m === 10) {
      b = 0;
      if (d > 4) b = -10;
    }
  }

  let jd = Math.floor(365.25 * (y1 + 4716)) + Math.floor(30.6001 * (m1 + 1)) + d + b - 1524;

  b = 0;
  if (jd > 2299160) {
    a = Math.floor((jd - 1867216.25) / 36524.25);
    b = 1 + a - Math.floor(a / 4);
  }

  let bb = jd + b + 1524;
  let cc = Math.floor((bb - 122.1) / 365.25);
  let dd = Math.floor(365.25 * cc);
  let ee = Math.floor((bb - dd) / 30.6001);

  d = bb - dd - Math.floor(30.6001 * ee);
  m = ee - 1;
  if (ee > 13) {
    cc += 1;
    m = ee - 13;
  }
  y = cc - 4716;

  let wd = (((jd + 1) % 7) + 7) % 7;

  let iyear = 10631 / 30;
  let epochastro = 1948084;
  let epochcivil = 1948085;

  let shift1 = 8.01 / 60;

  let z = jd - epochastro;
  let cyc = Math.floor(z / 10631);
  z = z - 10631 * cyc;
  let j = Math.floor((z - shift1) / iyear);
  let iy = 30 * cyc + j;
  z = z - Math.floor(j * iyear + shift1);
  let im = Math.floor((z + 28.5001) / 29.5);
  if (m === 13) im = 12;
  let id = z - Math.floor(29.5001 * im - 29);

  const monthNames = [
    "محرم", "صفر", "ربيع الأول", "ربيع الثاني", "جمادى الأولى", "جمادى الآخرة",
    "رجب", "شعبان", "رمضان", "شوال", "ذو القعدة", "ذو الحجة"
  ];

  return {
    day: id,
    month: im,
    year: iy,
    monthName: monthNames[im - 1],
  };
}

export function toArabicNumerals(num: number | string): string {
  const arabicNumbers = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return String(num).replace(/[0-9]/g, (d) => arabicNumbers[parseInt(d)]);
}
