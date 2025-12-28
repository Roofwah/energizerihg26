// Utility to save data to XML file
export function saveToXml(data: any, filename: string) {
  const xmlContent = jsonToXml(data);
  if ((window as any).require) {
    const { ipcRenderer } = (window as any).require('electron');
    ipcRenderer.invoke('save-xml', { xmlContent, filename });
  } else {
    // Fallback: download as file in browser
    const blob = new Blob([xmlContent], { type: 'application/xml' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}

function jsonToXml(json: any): string {
  // Simple conversion for demo purposes
  let xml = '<root>';
  for (const key in json) {
    xml += `<${key}>${json[key]}</${key}>`;
  }
  xml += '</root>';
  return xml;
}
