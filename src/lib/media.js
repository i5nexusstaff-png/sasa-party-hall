// Cloudinary addresses look like https://res.cloudinary.com/<cloud>/image/upload/v123/sasa/abc.webp
// Instructions placed after "/upload/" make Cloudinary send a smaller, faster copy.
const withOptions = (url, options) => url.replace('/upload/', `/upload/${options}/`);
const withExtension = (url, ext) => url.replace(/\.\w+$/, `.${ext}`);

export const isVideo = (url) => url.includes('/video/upload/');

/** Photo at most `width` pixels wide, in the best format for the visitor's browser. */
export const photo = (url, width) => withOptions(url, `c_limit,f_auto,q_auto,w_${width}`);

/** MP4 with sound that plays in every browser, including videos recorded on an iPhone. */
export const video = (url) => withExtension(withOptions(url, 'ac_aac,c_limit,q_auto,vc_h264,w_1920'), 'mp4');

/** Still picture of a photo or video. */
export const still = (url, width) =>
  isVideo(url) ? withExtension(withOptions(url, `c_limit,q_auto,so_0,w_${width}`), 'jpg') : photo(url, width);

/** Small, heavily blurred still for filling the space behind a tall photo or video. */
export const blurred = (url) =>
  isVideo(url)
    ? withExtension(withOptions(url, 'c_limit,e_blur:1500,q_auto,so_0,w_500'), 'jpg')
    : withOptions(url, 'c_limit,e_blur:1500,f_auto,q_auto,w_500');

/** Cloudinary's name for the file, needed to delete it. */
export const publicId = (url) => url.replace(/^.*\/upload\/(v\d+\/)?/, '').replace(/\.\w+$/, '');
