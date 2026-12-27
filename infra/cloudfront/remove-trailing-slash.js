// CloudFront Function "remove-trailing-slash" (runtime cloudfront-js-2.0, event: viewer request).
// Pages live at extensionless keys, so "/services/x/" would be a 404: send it to "/services/x" for good.
// It also sends www.emrecancioglu.com to the address without "www." (one behavior takes only one viewer request function).
// Not managed by Terraform: after a change, paste it into CloudFront > Functions and publish it.
var SITE = 'https://emrecancioglu.com';

function handler(event) {
  var request = event.request;
  var isWww = Boolean(request.headers.host) && request.headers.host.value === 'www.emrecancioglu.com';
  var hasSlash = request.uri !== '/' && request.uri.endsWith('/');
  if (!isWww && !hasSlash) return request;

  var path = request.uri.replace(/\/+$/, '');
  var query = Object.keys(request.querystring)
    .map(function (key) {
      var entry = request.querystring[key];
      return (entry.multiValue || [entry])
        .map(function (item) {
          return item.value ? key + '=' + item.value : key;
        })
        .join('&');
    })
    .join('&');

  return {
    statusCode: 301,
    statusDescription: 'Moved Permanently',
    // The full address, so that "//example.com/" cannot lead to another site
    headers: { location: { value: SITE + (path || '/') + (query ? '?' + query : '') } },
  };
}
