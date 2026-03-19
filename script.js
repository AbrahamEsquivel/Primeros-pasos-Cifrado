// =========================================================
// 1. CONTROL DE INTERFAZ Y ALFABETOS
// =========================================================

// Estoy agregando un event listener al input de alfabeto para que cada vez que el usuario escriba algo,
// actualice el texto que muestra la longitud actual del alfabeto.
document.getElementById('alfabeto').addEventListener('input', function() {
    // Aquí tomo el valor del input y calculo su longitud para mostrarla al usuario.
    document.getElementById('info-longitud').innerText = `Longitud actual: ${this.value.length} caracteres`;
    // Si hay texto cifrado, intento descifrar automáticamente con el nuevo alfabeto.
    const textoCifrado = document.getElementById('textoCifrado').value;
    if (textoCifrado) {
        ejecutar('descifrar');
    }
});

// Esta función la uso para cargar alfabetos predefinidos según el tipo que elija el usuario.
// Por ejemplo, si elige 'az_min', pongo las letras minúsculas del español.
function cargarAlfabeto(tipo) {
    // Primero, obtengo el elemento del input donde va el alfabeto.
    const inputAlfabeto = document.getElementById('alfabeto');
    // Si es personalizado, no cambio nada, dejo lo que el usuario tenga.
    if (tipo === 'personalizado') {
        // No hago nada, el alfabeto queda como está.
        return;
    }
    // Si el tipo es 'az_min', asigno las letras minúsculas con ñ.
    if (tipo === 'az_min') {
        inputAlfabeto.value = "abcdefghijklmnñopqrstuvwxyz";
    // Si es 'ascii_94', pongo los caracteres imprimibles del ASCII.
    } else if (tipo === 'ascii_94') {
        inputAlfabeto.value = " !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~";
    // Para 'extendido', creo un alfabeto más largo con caracteres especiales y lo corto a 128.
    } else if (tipo === 'extendido') {
        // Aquí construyo el alfabeto extendido empezando con ASCII básico.
        let extendido = " !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~";
        // Agrego caracteres latinos extendidos.
        extendido += "¡¢£¤¥¦§¨©ª«¬®¯°±²³´µ¶·¸¹º»¼½¾¿ÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖ×ØÙÚÛÜÝÞßàáâãäåæçèéêëìíîïðñòóôõö÷øùúûüýþÿ";
        // Asigno solo los primeros 128 caracteres.
        inputAlfabeto.value = extendido.substring(0, 128); // Cortamos a 128 exactos como pediste
    }
    
    // Después de cambiar el valor, disparo el evento 'input' para que se actualice el contador de longitud y desencripte si hay texto.
    inputAlfabeto.dispatchEvent(new Event('input'));
}

// Esta función actualiza la interfaz según el método de cifrado seleccionado.
// Por ejemplo, oculta cosas que no se usan en Atbash.
function actualizarInterfaz() {
    // Obtengo el método seleccionado del dropdown.
    const metodo = document.getElementById('metodo').value;
    // Obtengo el div del desplazamiento.
    const divDesp = document.getElementById('div-desp');
    // Obtengo el botón de fuerza bruta.
    const btnBruta = document.getElementById('btn-bruta');
    // Obtengo el input del alfabeto.
    const inputAlfabeto = document.getElementById('alfabeto');

    // Si es Atbash, oculto el div de desplazamiento porque no lo necesita.
    divDesp.style.visibility = (metodo === 'atbash') ? 'hidden' : 'visible';
    
    // También oculto el botón de fuerza bruta en Atbash, ya que solo hay una posibilidad.
    btnBruta.style.display = (metodo === 'atbash') ? 'none' : 'block';

    // Si es César ASCII, deshabilito el input de alfabeto y lo hago más transparente.
    inputAlfabeto.disabled = (metodo === 'cesar_ascii');
    inputAlfabeto.style.opacity = (metodo === 'cesar_ascii') ? '0.5' : '1';
}

// =========================================================
// 2. MOTORES DE CIFRADO (LA MAGIA MATEMÁTICA)
// =========================================================

// Esta función aplica el cifrado César con un alfabeto personalizado.
// Toma el texto, el alfabeto y el desplazamiento n.
function aplicarCesarCustom(texto, alfabeto, n) {
    // Inicializo la cadena de salida vacía.
    let salida = "";
    // Guardo la longitud del alfabeto para no calcularla cada vez.
    const L = alfabeto.length;
    // Recorro cada carácter del texto.
    for (let i = 0; i < texto.length; i++) {
        // Busco la posición del carácter en el alfabeto.
        const indice = alfabeto.indexOf(texto[i]);
        // Si no está en el alfabeto, lo dejo igual y paso al siguiente.
        if (indice === -1) { 
            salida += texto[i]; // Si el caracter no está en el alfabeto, lo deja igual
            continue; 
        }
        // Aplico la fórmula modular para el desplazamiento, manejando negativos.
        salida += alfabeto[((indice + n) % L + L) % L];
    }
    // Devuelvo el texto cifrado.
    return salida;
}

// Esta función aplica el cifrado César directamente sobre los códigos ASCII.
// Es útil para cualquier carácter, usando los 256 bytes.
function aplicarCesarASCII(texto, n) {
    // Inicializo la salida.
    let salida = "";
    // Recorro cada carácter.
    for (let i = 0; i < texto.length; i++) {
        // Obtengo el código ASCII, aplico el desplazamiento modular sobre 256.
        salida += String.fromCharCode(((texto.charCodeAt(i) + n) % 256 + 256) % 256);
    }
    // Devuelvo el resultado.
    return salida;
}

// Esta función aplica el cifrado Atbash, que invierte el alfabeto.
// El primer carácter se cambia por el último, y así sucesivamente.
function aplicarAtbash(texto, alfabeto) {
    // Inicializo la salida.
    let salida = "";
    // Guardo la longitud.
    const L = alfabeto.length;
    // Recorro el texto.
    for (let i = 0; i < texto.length; i++) {
        // Busco el índice.
        const indice = alfabeto.indexOf(texto[i]);
        // Si no está, lo dejo igual.
        if (indice === -1) { 
            salida += texto[i]; 
            continue; 
        }
        // Cambio por el carácter simétrico.
        salida += alfabeto[L - 1 - indice];
    }
    // Devuelvo el texto cifrado.
    return salida;
}

// =========================================================
// 3. CONTROLADOR PRINCIPAL
// =========================================================

// Esta es la función principal que maneja cifrar, descifrar y fuerza bruta.
// Recibe la acción como parámetro.
function ejecutar(accion) {
    // Obtengo el alfabeto del input.
    const alfabeto = document.getElementById('alfabeto').value;
    // Obtengo el método seleccionado.
    const metodo = document.getElementById('metodo').value;
    // Obtengo el desplazamiento, convirtiéndolo a número, por defecto 0.
    let desplazamiento = parseInt(document.getElementById('desplazamiento').value) || 0;
    
    // Inicializo la variable para el texto base.
    let textoBase = "";

    // Determino de dónde tomar el texto según la acción.
    if (accion === 'cifrar') {
        // Si es cifrar, tomo del texto normal.
        textoBase = document.getElementById('textoNormal').value;
    } else {
        // Si es descifrar o fuerza bruta, tomo del texto cifrado.
        textoBase = document.getElementById('textoCifrado').value;
        // Si no hay texto cifrado, aviso al usuario.
        if (!textoBase) { alert("Pega un texto cifrado primero."); return; }
    }

    // Si es descifrar, invierto el desplazamiento.
    if (accion === 'descifrar') {
        desplazamiento = -desplazamiento;
    }

    // Inicializo el resultado.
    let resultado = "";

    // Si la acción es fuerza bruta, entro en este bloque.
    if (accion === 'fuerza_bruta') {
        // Inicializo variables para guardar el mejor resultado.
        let mejorPuntaje = -1;
        let mejorTexto = "";
        let mejorDesp = 0;
        let historial = "";
        
        // Determino el límite según el método: 256 para ASCII, longitud del alfabeto para custom.
        let limite = (metodo === 'cesar_ascii') ? 256 : alfabeto.length;

        // Pruebo cada posible desplazamiento desde 1 hasta el límite.
        for (let i = 1; i <= limite; i++) {
            // Aplico el cifrado con este desplazamiento.
            let txtPrueba = (metodo === 'cesar_ascii') 
                ? aplicarCesarASCII(textoBase, i) 
                : aplicarCesarCustom(textoBase, alfabeto, i);

            // Calculo un puntaje basado en vocales y palabras comunes para adivinar si es legible.
            let ptj = (txtPrueba.match(/[aeiouáéíóú]/gi) || []).length; 
            // Bonus si contiene "ssh" o "servidor".
            if (txtPrueba.toLowerCase().includes("ssh") || txtPrueba.toLowerCase().includes("servidor")) ptj += 100;
            // Bonus por artículos comunes.
            if (txtPrueba.toLowerCase().includes(" el ") || txtPrueba.toLowerCase().includes(" la ")) ptj += 50;
            
            // Agrego al historial este intento.
            historial += `[Módulo ${i}]: ${txtPrueba}\n`;
            
            // Si este puntaje es mejor, lo guardo.
            if (ptj > mejorPuntaje) { 
                mejorPuntaje = ptj; 
                mejorTexto = txtPrueba; 
                mejorDesp = i; 
            }
        }

        // Construyo el resultado con el mejor texto y el historial.
        resultado = `🌟 MEJOR COINCIDENCIA (Desplazamiento real usado: ${mejorDesp}):\n${mejorTexto}\n\n`;
        resultado += `--- Historial Completo de Fuerza Bruta ---\n${historial}`;
        
        // Pongo el resultado en el textarea de recuperado.
        document.getElementById('textoRecuperado').value = resultado;
        // Salgo de la función porque fuerza bruta ya manejó todo.
        return; // Salimos porque la fuerza bruta maneja su propio renderizado
    }

    // Si no es fuerza bruta, aplico la lógica normal.
    if (metodo === 'cesar_custom') {
        // Si es César custom, uso la función correspondiente.
        resultado = aplicarCesarCustom(textoBase, alfabeto, desplazamiento);
    } else if (metodo === 'cesar_ascii') {
        // Si es César ASCII, uso esa función.
        resultado = aplicarCesarASCII(textoBase, desplazamiento);
    } else if (metodo === 'atbash') {
        // Si es Atbash, aplico Atbash.
        resultado = aplicarAtbash(textoBase, alfabeto);
    }

    // Dependiendo de la acción, pongo el resultado en la caja correspondiente.
    if (accion === 'cifrar') {
        // Si cifré, pongo en textoCifrado y limpio recuperado.
        document.getElementById('textoCifrado').value = resultado;
        document.getElementById('textoRecuperado').value = "";
    } else {
        // Si descifré, pongo en textoRecuperado.
        document.getElementById('textoRecuperado').value = resultado;
    }
}

// Al cargar la página, actualizo la interfaz para que empiece bien configurada.
actualizarInterfaz();