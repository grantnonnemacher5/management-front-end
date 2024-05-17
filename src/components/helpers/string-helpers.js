export function titleize(snakeCaseStr) {
    return snakeCaseStr
        .split('_')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
}

export const parseQueryString = _ => {
    const queryString = window.location.search;
    const searchParams = new URLSearchParams(queryString);
    
    const paramsObj = {};
    for (const [key, value] of searchParams) {
        paramsObj[key] = value;
    }
    
    return paramsObj
  }