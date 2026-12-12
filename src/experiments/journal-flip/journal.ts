import page01Asset from "./assets/page-01.png";
import page02Asset from "./assets/page-02.png";
import page03Asset from "./assets/page-03.png";
import page04Asset from "./assets/page-04.png";
import page05Asset from "./assets/page-05.png";
import page06Asset from "./assets/page-06.png";

export const images = [
  page01Asset,
  page02Asset,
  page03Asset,
  page04Asset,
  page05Asset,
  page06Asset,
] as const;

export const PAGE_W = 1.55;
export const PAGE_H = 2.05;
export const SEGMENTS = 32;
export const LAST_PAGE = images.length - 1;