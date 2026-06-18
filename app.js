/**
 * Controlador Principal de la Aplicación (UI Glue Code)
 * 
 * Conecta los elementos de la interfaz de usuario con el tokenizador (lexer.js),
 * el analizador sintáctico (parser.js) y el graficador (renderer.js).
 */
document.addEventListener('DOMContentLoaded', () => {
  const inputExpr = document.getElementById('expression-input');
  const btnParse = document.getElementById('btn-parse');
  const alertBox = document.getElementById('status-alert');
  const tokensTableBody = document.querySelector('#tokens-table tbody');
  const consoleLogs = document.getElementById('console-logs');
  const treeRoot = document.getElementById('tree-root');
  const btnSemantic = document.getElementById('btn-semantic');
  const semanticDiagnostics = document.getElementById('semantic-diagnostics');
  
  let arbolActual = null;

  /**
   * Ejecuta el análisis léxico y sintáctico sobre la expresión y dibuja los resultados.
   */
  function ejecutarAnalisis(expresion) {
    // 1. Reiniciar el estado visual
    tokensTableBody.innerHTML = '';
    consoleLogs.innerHTML = '';
    treeRoot.innerHTML = '';
    semanticDiagnostics.innerHTML = '<span style="color: var(--color-text-light); font-size: 0.9rem;">Aún no se ha ejecutado el análisis semántico.</span>';
    btnSemantic.disabled = true;
    arbolActual = null;
    
    alertBox.className = 'alert alert-info';
    alertBox.textContent = 'Analizando expresión...';
    
    let tokens = [];
    
    // 2. Fase de Análisis Léxico
    try {
      tokens = tokenizar(expresion);
      
      // Mostrar los tokens en la tabla
      tokensTableBody.innerHTML = tokens.map((tk, idx) => {
        let badgeClass = 'token-badge';
        if (tk.type === '+' || tk.type === '*' || tk.type === '(' || tk.type === ')') {
          badgeClass += ' token-badge-op';
        } else if (tk.type === '$') {
          badgeClass += ' token-badge-eof';
        }
        
        return `
          <tr>
            <td>${idx}</td>
            <td><span class="${badgeClass}">${tk.type}</span></td>
            <td style="font-family: var(--font-mono); font-weight: 500;">${tk.value}</td>
            <td style="color: var(--color-text-light); font-size: 0.8rem;">[${tk.start}, ${tk.end})</td>
          </tr>
        `;
      }).join('');
      
    } catch (err) {
      // Registrar error léxico
      alertBox.className = 'alert alert-error';
      alertBox.innerHTML = `<strong>Error Léxico:</strong> ${err.message}`;
      
      consoleLogs.innerHTML = `<div class="console-line console-error">${err.message}</div>`;
      tokensTableBody.innerHTML = `<tr><td colspan="4" style="text-align: center; color: var(--color-error); font-weight: 500;">Fallo en el Análisis Léxico</td></tr>`;
      treeRoot.innerHTML = `<span style="color: var(--color-error); font-weight: 500;">No se puede construir el árbol sintáctico debido a un error léxico.</span>`;
      return;
    }

    // 3. Fase de Análisis Sintáctico
    const parser = new Parser(tokens);
    try {
      const arbolSintactico = parser.analizar();
      
      // Imprimir el log de derivación en el panel tipo Consola
      consoleLogs.innerHTML = parser.logs.map(log => {
        let cssClass = 'console-line';
        if (log.style === 'success') cssClass += ' console-success';
        else if (log.style === 'error') cssClass += ' console-error';
        else if (log.style === 'info') cssClass += ' console-info';
        return `<div class="${cssClass}">> ${log.text}</div>`;
      }).join('');
      
      // Mostrar alerta de éxito
      alertBox.className = 'alert alert-success';
      alertBox.innerHTML = `<strong>¡Éxito!</strong> La estructura sintáctica es correcta para la gramática LL(1).`;
      
      // 4. Dibujar el Árbol Sintáctico
      treeRoot.innerHTML = `<ul>${renderizarArbol(arbolSintactico)}</ul>`;
      
      // Habilitar botón semántico
      arbolActual = arbolSintactico;
      btnSemantic.disabled = false;
      
    } catch (err) {
      // Registrar error sintáctico
      alertBox.className = 'alert alert-error';
      alertBox.innerHTML = `<strong>Error Sintáctico:</strong> ${err.message}`;
      
      // Mostrar bitácora procesada hasta el punto de falla
      consoleLogs.innerHTML = parser.logs.map(log => {
        let cssClass = 'console-line';
        if (log.style === 'success') cssClass += ' console-success';
        else if (log.style === 'error') cssClass += ' console-error';
        else if (log.style === 'info') cssClass += ' console-info';
        return `<div class="${cssClass}">> ${log.text}</div>`;
      }).join('');
      
      // Imprimir el mensaje de error exacto
      consoleLogs.innerHTML += `<div class="console-line console-error">> ERROR: ${err.message}</div>`;
      
      treeRoot.innerHTML = `<span style="color: var(--color-error); font-weight: 500;">No se puede construir el árbol sintáctico debido a un error sintáctico.</span>`;
    }
  }

  // --- REGISTRAR EVENTOS DE LA INTERFAZ ---

  // Botón "Analizar"
  btnParse.addEventListener('click', () => {
    ejecutarAnalisis(inputExpr.value);
  });

  // Botón "Ejecutar Análisis Semántico"
  btnSemantic.addEventListener('click', () => {
    if (!arbolActual) return;
    
    semanticDiagnostics.innerHTML = '<span style="color: var(--color-text-light); font-size: 0.9rem;">Ejecutando...</span>';
    
    const analyzer = new SemanticAnalyzer(arbolActual);
    const diagnostics = analyzer.analyze();
    
    if (diagnostics.length === 0) {
      semanticDiagnostics.innerHTML = '<span style="color: var(--color-text-light); font-size: 0.9rem;">Sin resultados.</span>';
      return;
    }
    
    semanticDiagnostics.innerHTML = diagnostics.map(diag => {
      return `<div class="semantic-item ${diag.type}">${diag.message}</div>`;
    }).join('');
  });

  // Presionar la tecla Enter en la caja de texto
  inputExpr.addEventListener('keyup', (e) => {
    if (e.key === 'Enter') {
      ejecutarAnalisis(inputExpr.value);
    }
  });

  // Botones de ejemplos rápidos
  document.querySelectorAll('.quick-example-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const expr = btn.getAttribute('data-expr');
      inputExpr.value = expr;
      ejecutarAnalisis(expr);
    });
  });

  // Realizar primer análisis por defecto con el valor de la caja
  ejecutarAnalisis(inputExpr.value);
});
