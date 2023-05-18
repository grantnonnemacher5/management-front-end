export function seo(data = {}) {
  data.title = `${data.title} | EnergyPrint`;
  data.metaDescription = data.metaDescription || 'Utility Data Processing and Analytics';

  document.title = data.title;
  document.querySelector('meta[name="description"]').setAttribute('content', data.metaDescription);
}