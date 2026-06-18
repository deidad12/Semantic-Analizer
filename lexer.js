/**
 * Analizador Léxico (Tokenizer)
 * 
 * Esta función es la primera fase de nuestro compilador. Se encarga de leer 
 * la cadena de caracteres de entrada y agrupar los caracteres en unidades con significado 
 * llamadas "Tokens" (los terminales de nuestra gramática).
 */
function tokenizar(entrada) {
  const tokens = [];
  let i = 0;
  const len = entrada.length;
  
  while (i < len) {
    const char = entrada[i];
    
    // 1. Ignorar espacios en blanco
    if (/\s/.test(char)) {
      i++;
      continue;
    }
    
    // 2. Identificar operadores y delimitadores de un solo carácter
    if (char === '+' || char === '-' || char === '*' || char === '/' || char === '(' || char === ')') {
      tokens.push({ 
        type: char, 
        value: char, 
        start: i, 
        end: i + 1 
      });
      i++;
      continue;
    }
    
    // 3. Identificar identificadores (variables) y números
    // Mapea cualquier identificador que empiece con letra o número en la categoría 'id'
    const wordMatch = entrada.slice(i).match(/^([a-zA-Z_][a-zA-Z0-9_]*|[0-9]+(?:\.[0-9]+)?)/);
    if (wordMatch) {
      const val = wordMatch[1];
      tokens.push({ 
        type: 'id', 
        value: val, 
        start: i, 
        end: i + val.length 
      });
      i += val.length;
      continue;
    }
    
    // 4. Reporte de Error Léxico
    // Si llegamos aquí, el carácter actual no pertenece al alfabeto del lenguaje
    throw new Error(`[ERROR LÉXICO]: Carácter no permitido '${char}' en la posición ${i + 1}`);
  }
  
  // 5. Token especial de fin de entrada ($) (EOF)
  tokens.push({ 
    type: '$', 
    value: '$', 
    start: len, 
    end: len 
  });
  
  return tokens;
}
