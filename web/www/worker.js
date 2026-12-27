// www.hemorook.com only redirects to the site. A separate Worker, so the site itself stays plain files.
export default {
  fetch(request) {
    const url = new URL(request.url);
    return Response.redirect(`https://hemorook.com${url.pathname}${url.search}`, 301);
  },
};
