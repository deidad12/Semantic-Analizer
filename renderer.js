/**
 * Renderizador de Árbol Sintáctico
 * 
 * Esta función recursiva toma la estructura de nodos construida por el
 * analizador sintáctico y genera el HTML anidado (<ul> y <li>)
 * que CSS se encarga de conectar y estilizar de forma visual.
 */
function renderizarArbol(node) {
  if (!node) return '';
  
  // Clases CSS según el tipo de nodo
  let classes = 'node';
  if (node.isTerminal) {
    classes += ' terminal';
  } else if (node.isEpsilon) {
    classes += ' epsilon';
  }
  
  // Construir nodo actual y procesar hijos recursivamente
  let html = `<li><div class="${classes}">${node.name}</div>`;
  if (node.children && node.children.length > 0) {
    html += '<ul>';
    node.children.forEach(child => {
      html += renderizarArbol(child);
    });
    html += '</ul>';
  }
  html += '</li>';
  
  return html;
}
