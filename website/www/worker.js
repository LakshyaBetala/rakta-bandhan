// www.raktabandhan.com sends every visitor to the same page on raktabandhan.com,
// so search engines see one website and not two copies.
export default {
  fetch(request) {
    const url = new URL(request.url);
    url.protocol = 'https:';
    url.hostname = 'raktabandhan.com';
    return Response.redirect(url.href, 301);
  },
};
