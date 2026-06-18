/**
 * Analizador Sintáctico LL(1) (Parser por Descenso Recursivo)
 * 
 * Esta es la segunda fase del compilador. Recibe la lista de tokens generada
 * por el Lexer y determina si la estructura sigue las reglas de producción de la gramática.
 * 
 * Gramática Utilizada (Libre de recursividad por la izquierda):
 *   E  -> T E'
 *   E' -> + T E' | - T E' | ε
 *   T  -> F T'
 *   T' -> * F T' | / F T' | ε
 *   F  -> ( E ) | id
 */
class Parser {
  constructor(tokens) {
    this.tokens = tokens;
    this.pos = 0; // Posición actual en la lista de tokens
    this.token_actual = tokens[0] || { type: '$', value: '$' };
    this.logs = []; // Bitácora de pasos para la UI
  }

  /**
   * Avanza al siguiente token en el flujo de entrada.
   */
  avanzar() {
    this.pos++;
    if (this.pos < this.tokens.length) {
      this.token_actual = this.tokens[this.pos];
    } else {
      this.token_actual = { type: '$', value: '$' };
    }
  }

  /**
   * Valida que el token actual sea del tipo esperado.
   * Si es correcto, avanza; si no, lanza un error de sintaxis.
   */
  coincidir(tipoEsperado) {
    if (this.token_actual.type === tipoEsperado) {
      const val = this.token_actual.value;
      this.log(`-> Coincidencia exitosa: '${val}' (tipo esperado: ${tipoEsperado})`, 'success');
      this.avanzar();
      return { name: val, isTerminal: true };
    } else {
      throw new Error(`[ERROR SINTÁCTICO]: Se esperaba '${tipoEsperado}' pero se encontró '${this.token_actual.value}' en la posición ${this.token_actual.start + 1}`);
    }
  }

  /**
   * Registra un mensaje en la bitácora de ejecución.
   */
  log(msg, style = 'normal') {
    this.logs.push({ text: msg, style });
  }

  // --- PROCEDIMIENTOS RECURSIVOS (REGLAS GRAMATICALES) ---

  /**
   * Regla: E -> T E'
   */
  E() {
    this.log("Entrando a E. Aplicando regla: E -> T E'");
    const node = { name: 'E', children: [] };
    
    node.children.push(this.T());
    node.children.push(this.E_prima());
    
    this.log("Saliendo de E");
    return node;
  }

  /**
   * Regla: E' -> + T E' | - T E' | ε
   */
  E_prima() {
    this.log(`Entrando a E'. Token actual: '${this.token_actual.value}'`);
    const node = { name: "E'", children: [] };
    
    if (this.token_actual.type === '+' || this.token_actual.type === '-') {
      const op = this.token_actual.type;
      this.log(`Aplicando regla: E' -> ${op} T E'`);
      node.children.push(this.coincidir(op));
      node.children.push(this.T());
      node.children.push(this.E_prima());
    } else {
      this.log("Aplicando regla: E' -> ε (Producción vacía)");
      node.children.push({ name: 'ε', isEpsilon: true });
    }
    
    this.log("Saliendo de E'");
    return node;
  }

  /**
   * Regla: T -> F T'
   */
  T() {
    this.log("Entrando a T. Aplicando regla: T -> F T'");
    const node = { name: 'T', children: [] };
    
    node.children.push(this.F());
    node.children.push(this.T_prima());
    
    this.log("Saliendo de T");
    return node;
  }

  /**
   * Regla: T' -> * F T' | / F T' | ε
   */
  T_prima() {
    this.log(`Entrando a T'. Token actual: '${this.token_actual.value}'`);
    const node = { name: "T'", children: [] };
    
    if (this.token_actual.type === '*' || this.token_actual.type === '/') {
      const op = this.token_actual.type;
      this.log(`Aplicando regla: T' -> ${op} F T'`);
      node.children.push(this.coincidir(op));
      node.children.push(this.F());
      node.children.push(this.T_prima());
    } else {
      this.log("Aplicando regla: T' -> ε (Producción vacía)");
      node.children.push({ name: 'ε', isEpsilon: true });
    }
    
    this.log("Saliendo de T'");
    return node;
  }

  /**
   * Regla: F -> ( E ) | id
   */
  F() {
    this.log(`Entrando a F. Token actual: '${this.token_actual.value}'`);
    const node = { name: 'F', children: [] };
    
    if (this.token_actual.type === 'id') {
      this.log("Aplicando regla: F -> id");
      node.children.push(this.coincidir('id'));
    } else if (this.token_actual.type === '(') {
      this.log("Aplicando regla: F -> ( E )");
      node.children.push(this.coincidir('('));
      node.children.push(this.E());
      node.children.push(this.coincidir(')'));
    } else {
      throw new Error(`[ERROR SINTÁCTICO en F]: Se esperaba 'id' o '(' pero se encontró '${this.token_actual.value}'`);
    }
    
    this.log("Saliendo de F");
    return node;
  }

  /**
   * Inicia el proceso de análisis sintáctico.
   */
  analizar() {
    this.log("Iniciando análisis sintáctico (Descendente Recursivo)...", "info");
    const root = this.E();
    
    // Si terminamos de derivar, pero la entrada aún tiene tokens pendientes
    if (this.token_actual.type !== '$') {
      throw new Error(`[ERROR SINTÁCTICO]: Se procesó la expresión pero quedaron tokens adicionales sin analizar: '${this.token_actual.value}'`);
    }
    
    this.log("¡EXCELENTE! Estructura sintáctica válida.", "success");
    return root;
  }
}
