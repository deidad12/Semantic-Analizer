/**
 * Analizador Semántico
 * 
 * Recorre el árbol de análisis sintáctico (Parse Tree) generado por el Parser
 * para realizar comprobaciones de significado, tales como:
 * - Uso de variables no definidas
 * - Compatibilidad de tipos en operaciones aritméticas
 * - Detección de división por cero
 */

const defaultSymbolTable = {
  'posicion': { type: 'number', value: 10 },
  'inicial': { type: 'number', value: 5 },
  'velocidad': { type: 'number', value: 2 },
  'x': { type: 'number', value: 0 },
  'y': { type: 'number', value: 0 },
  'z': { type: 'number', value: 0 },
  'a': { type: 'number', value: 0 },
  'b': { type: 'number', value: 0 },
  'c': { type: 'number', value: 0 },
  'texto': { type: 'string', value: "hola" }
};

class SemanticAnalyzer {
  constructor(tree) {
    this.tree = tree;
    this.diagnostics = [];
    this.symbolTable = { ...defaultSymbolTable };
  }

  analyze() {
    this.diagnostics = [];
    if (!this.tree) return this.diagnostics;
    
    this.walk(this.tree);
    
    if (this.diagnostics.length === 0) {
      this.diagnostics.push({
        type: 'success',
        message: 'Análisis semántico completado sin errores. Tipos y variables correctos.'
      });
    }
    
    return this.diagnostics;
  }

  walk(node) {
    if (!node || node.isTerminal || node.isEpsilon) return;

    // Verificar variables en nodos F -> id
    if (node.name === 'F') {
      const child = node.children[0];
      if (child && child.isTerminal && child.name !== '(') {
        const val = child.name;
        // Check if it's a number literal
        const isNumber = /^[0-9]+(\.[0-9]+)?$/.test(val);
        
        if (!isNumber) {
          // It's a variable identifier
          if (!this.symbolTable[val]) {
            this.diagnostics.push({
              type: 'error',
              message: `Error Semántico: Variable no definida '${val}'.`
            });
          } else {
            // Check type compatibility (assuming all operations are arithmetic)
            const symType = this.symbolTable[val].type;
            if (symType !== 'number') {
              this.diagnostics.push({
                type: 'error',
                message: `Error de Tipo: Operación aritmética no válida con la variable '${val}' de tipo '${symType}'.`
              });
            }
          }
        } else {
          // If it's a literal zero, we might want to flag it if it's right side of a division
          // We handle division by zero in T'
        }
      }
    }

    // Detectar división por cero en T' -> / F T'
    if (node.name === "T'") {
      const opNode = node.children[0];
      if (opNode && opNode.name === '/') {
        // El siguiente hijo es F
        const fNode = node.children[1];
        if (fNode && fNode.name === 'F') {
          const fChild = fNode.children[0];
          if (fChild && fChild.isTerminal) {
            const val = fChild.name;
            if (val === '0' || val === '0.0') {
              this.diagnostics.push({
                type: 'error',
                message: `Error Semántico: División por cero detectada (literal '0').`
              });
            } else if (!/^[0-9]+(\.[0-9]+)?$/.test(val) && this.symbolTable[val]) {
              if (this.symbolTable[val].value === 0) {
                this.diagnostics.push({
                  type: 'warning',
                  message: `Advertencia Semántica: Posible división por cero. La variable '${val}' tiene un valor inicial de 0.`
                });
              }
            }
          }
        }
      }
    }

    // Recursively walk children
    if (node.children) {
      node.children.forEach(child => this.walk(child));
    }
  }
}
