'use strict';
/* ============ Biblioteca de ejercicios ============
   eq: none (sin equipo) | db (mancuernas) | gym (máquinas/gimnasio)
   lvl: 0 muy fácil · 1 principiante · 2 intermedio · 3 avanzado
   flags: j=salta · w=calentamiento · c=enfriamiento · f=cardio divertido            */
const EX = {};
function E(id, n, g, eq, lvl, kind, val, emo, tip, fl = '') {
  EX[id] = { id, n, g, eq, lvl, kind, val, emo, tip, jump: fl.includes('j'), warm: fl.includes('w'), cool: fl.includes('c'), fun: fl.includes('f') };
}
/* --- movilidad: calentar y enfriar --- */
E('gato', 'Gato–vaca', 'movilidad', 'none', 0, 'time', 30, '🐈', 'En cuatro apoyos, arquea y redondea la espalda despacio al ritmo de tu respiración.', 'wc');
E('circ', 'Círculos de brazos', 'movilidad', 'none', 0, 'time', 30, '🌀', 'Brazos abiertos: círculos grandes hacia adelante y luego hacia atrás.', 'w');
E('rot', 'Rotación de tronco', 'movilidad', 'none', 0, 'time', 30, '🌪️', 'De pie, gira el torso suave a cada lado y deja que los brazos te acompañen.', 'w');
E('marchasuave', 'Marcha suave', 'movilidad', 'none', 0, 'time', 40, '🚶', 'Camina en el lugar subiendo un poco las rodillas. Solo despierta el cuerpo.', 'w');
E('cad', 'Apertura de cadera', 'movilidad', 'none', 0, 'time', 30, '🧘', 'Zancada baja, lleva la cadera al frente y respira profundo. Cambia de lado a la mitad.', 'wc');
E('nino', 'Postura del niño', 'movilidad', 'none', 0, 'time', 30, '🙇', 'Siéntate sobre los talones, estira los brazos al frente y relaja la frente en el suelo.', 'c');
E('isq', 'Estiramiento de isquios', 'movilidad', 'none', 0, 'time', 30, '🦒', 'Sentado con una pierna estirada, inclínate desde la cadera sin redondear la espalda.', 'c');
E('pechoest', 'Estiramiento de pecho', 'movilidad', 'none', 0, 'time', 30, '🫶', 'Apoya el antebrazo en una pared y gira el cuerpo despacio hasta sentir el estiramiento.', 'c');
E('cuad', 'Estiramiento de cuádriceps', 'movilidad', 'none', 0, 'time', 30, '🦩', 'De pie, lleva el talón al glúteo y sostén. Cambia de pierna a la mitad.', 'c');
/* --- sin equipo --- */
E('sentsilla', 'Sentadilla a la silla', 'piernas', 'none', 0, 'reps', 10, '🪑', 'Siéntate en una silla y levántate sin usar las manos. Baja controlado.');
E('sent', 'Sentadilla', 'piernas', 'none', 1, 'reps', 12, '🦵', 'Pies al ancho de hombros, siéntate hacia atrás, pecho arriba. Sube empujando el suelo.');
E('zanc', 'Zancadas alternas', 'piernas', 'none', 1, 'reps', 10, '🚶‍♀️', 'Da un paso largo y baja la rodilla de atrás casi al suelo. Empuja con el talón para volver.');
E('talones', 'Elevación de talones', 'piernas', 'none', 0, 'reps', 15, '🦶', 'Sube a las puntas despacio y baja controlado. Apóyate en una pared si quieres.');
E('sentbulg', 'Sentadilla búlgara', 'piernas', 'none', 3, 'reps', 8, '🏔️', 'Pie trasero apoyado en una silla. Baja recto con el torso erguido.');
E('puente', 'Puente de glúteos', 'gluteos', 'none', 1, 'reps', 15, '🌉', 'Acostado, rodillas dobladas. Sube la cadera apretando glúteos arriba 1 segundo.');
E('sumo', 'Sentadilla sumo', 'gluteos', 'none', 1, 'reps', 12, '🤼', 'Pies bien abiertos, puntas hacia fuera. Baja recto y aprieta glúteos al subir.');
E('patada', 'Patada de glúteo', 'gluteos', 'none', 1, 'reps', 12, '🐴', 'En cuatro apoyos, empuja un talón hacia el techo sin arquear la espalda.');
E('puente1', 'Puente a una pierna', 'gluteos', 'none', 2, 'reps', 10, '🦩', 'Como el puente, pero con una pierna estirada. Mantén la cadera nivelada.');
E('flexpared', 'Flexiones en pared', 'pecho', 'none', 0, 'reps', 12, '🧱', 'Manos en la pared, cuerpo recto. Acerca el pecho a la pared y empuja.');
E('flexrod', 'Flexiones en rodillas', 'pecho', 'none', 1, 'reps', 8, '🙌', 'Rodillas en el suelo, cuerpo recto de rodillas a cabeza. Baja el pecho casi al suelo.');
E('flex', 'Flexiones', 'pecho', 'none', 2, 'reps', 10, '💥', 'Cuerpo en tabla, codos a 45°. Baja el pecho al suelo y empuja fuerte.');
E('fondos', 'Fondos en silla', 'brazos', 'none', 2, 'reps', 10, '💺', 'Manos en el borde de una silla firme. Baja doblando codos hacia atrás y sube.');
E('curltoalla', 'Curl con toalla', 'brazos', 'none', 0, 'reps', 12, '🧣', 'Pisa una toalla y tira de los extremos con tensión como si hicieras un curl.');
E('superman', 'Superman', 'espalda', 'none', 1, 'reps', 12, '🦸', 'Boca abajo, levanta brazos y piernas a la vez y sostén 1 segundo.');
E('remomochila', 'Remo con mochila', 'espalda', 'none', 1, 'reps', 12, '🎒', 'Inclinado con la espalda recta, jala una mochila cargada hacia tu cintura.');
E('plancharod', 'Plancha en rodillas', 'core', 'none', 0, 'time', 20, '🪵', 'Antebrazos y rodillas en el suelo, cuerpo en línea. Abdomen firme y respira.');
E('plancha', 'Plancha', 'core', 'none', 2, 'time', 30, '🧱', 'Antebrazos en el suelo, cuerpo recto como una tabla. No dejes caer la cadera.');
E('bicho', 'Bicho muerto', 'core', 'none', 1, 'reps', 10, '🪲', 'Boca arriba, brazos al techo. Baja brazo y pierna contrarios sin despegar la espalda.');
E('crunch', 'Abdominales cortos', 'core', 'none', 1, 'reps', 15, '🍫', 'Manos en la nuca sin jalar. Sube solo los hombros apretando el abdomen.');
E('bicia', 'Bicicleta en el aire', 'core', 'none', 1, 'reps', 16, '🚲', 'Boca arriba, lleva el codo a la rodilla contraria alternando, lento y controlado.');
E('escal', 'Escaladores', 'core', 'none', 2, 'time', 30, '🧗', 'En posición de flexión, lleva las rodillas al pecho alternando a buen ritmo.');
E('pajaro', 'Pájaro–perro', 'core', 'none', 1, 'reps', 10, '🐕', 'En cuatro apoyos, estira brazo y pierna contrarios y vuelve. Cadera quieta.');
/* --- cardio divertido --- */
E('baile', 'Baile libre', 'cardio', 'none', 0, 'time', 90, '💃', 'Pon tu canción favorita y muévete como si nadie te viera. Cuenta como ejercicio. De verdad.', 'f');
E('boxeo', 'Boxeo de sombra', 'cardio', 'none', 1, 'time', 60, '🥊', 'Pies firmes, golpea al aire: jab, directo, gancho. Imagina al enemigo que quieras.', 'f');
E('marcha', 'Marcha rápida', 'cardio', 'none', 0, 'time', 90, '🚶', 'Camina en el lugar o por la casa a paso vivo moviendo los brazos.', 'f');
E('lateral', 'Pasos laterales', 'cardio', 'none', 0, 'time', 60, '↔️', 'Paso al lado, junta los pies, y de vuelta. Baja un poco la cadera para sentirlo más.', 'f');
E('rodillas', 'Rodillas arriba', 'cardio', 'none', 1, 'time', 40, '⬆️', 'Sube las rodillas alternando hasta la cintura al ritmo que puedas sostener.', 'f');
E('jacks', 'Jumping jacks', 'cardio', 'none', 1, 'time', 40, '⭐', 'Salta abriendo piernas y brazos a la vez. Aterriza suave.', 'fj');
E('burpee', 'Burpees', 'cardio', 'none', 3, 'time', 30, '🔥', 'Baja al suelo, salta de vuelta a pie y salta arriba con las manos al cielo.', 'fj');
E('patinador', 'Patinador', 'cardio', 'none', 2, 'time', 40, '⛸️', 'Salta de lado a lado como un patinador, cruzando la pierna de atrás.', 'fj');
/* --- mancuernas --- */
E('goblet', 'Sentadilla goblet', 'piernas', 'db', 1, 'reps', 12, '🏆', 'Sostén una mancuerna al pecho y haz una sentadilla profunda con la espalda recta.');
E('zancdb', 'Zancadas con mancuernas', 'piernas', 'db', 2, 'reps', 10, '🏋️', 'Una mancuerna en cada mano, zancada larga alternando piernas.');
E('rdl', 'Peso muerto rumano', 'gluteos', 'db', 2, 'reps', 10, '🌲', 'Mancuernas cerca de las piernas, lleva la cadera atrás con la espalda plana y vuelve apretando glúteos.');
E('hipdb', 'Hip thrust con mancuerna', 'gluteos', 'db', 1, 'reps', 12, '🍑', 'Espalda alta en el sofá, mancuerna en la cadera. Sube apretando glúteos arriba.');
E('presssuelo', 'Press de pecho en el suelo', 'pecho', 'db', 1, 'reps', 10, '🛌', 'Acostado, empuja las mancuernas al techo y baja hasta que los codos toquen el suelo.');
E('aperturas', 'Aperturas con mancuernas', 'pecho', 'db', 2, 'reps', 12, '🦅', 'Acostado, abre los brazos casi rectos como un abrazo y vuelve apretando el pecho.');
E('remodb', 'Remo con mancuerna', 'espalda', 'db', 1, 'reps', 12, '🚣', 'Una mano y rodilla en un banco, jala la mancuerna hacia la cadera con el codo pegado.');
E('presshomb', 'Press de hombros', 'hombros', 'db', 1, 'reps', 10, '🙆', 'De pie o sentado, empuja las mancuernas sobre la cabeza sin arquear la espalda.');
E('lateral_db', 'Elevaciones laterales', 'hombros', 'db', 1, 'reps', 12, '🕊️', 'Sube los brazos a los lados hasta la altura de los hombros, lento y sin balanceo.');
E('curl', 'Curl de bíceps', 'brazos', 'db', 1, 'reps', 12, '💪', 'Codos pegados al cuerpo, sube las mancuernas girando las palmas hacia ti.');
E('triext', 'Extensión de tríceps', 'brazos', 'db', 1, 'reps', 12, '🔱', 'Mancuerna con ambas manos sobre la cabeza, baja detrás de la nuca y estira.');
/* --- gimnasio --- */
E('prensa', 'Prensa de piernas', 'piernas', 'gym', 1, 'reps', 12, '🦿', 'Pies al ancho de hombros en la plataforma. Baja controlado y empuja sin bloquear rodillas.');
E('extpierna', 'Extensión de piernas', 'piernas', 'gym', 1, 'reps', 12, '🦵', 'Sentado en la máquina, estira las piernas y baja despacio.');
E('curlfem', 'Curl femoral', 'piernas', 'gym', 1, 'reps', 12, '🍗', 'Dobla las rodillas llevando los talones hacia los glúteos de forma controlada.');
E('hipbarra', 'Hip thrust con barra', 'gluteos', 'gym', 2, 'reps', 10, '🚀', 'Espalda en el banco, empuja la cadera arriba y aprieta glúteos 1 segundo.');
E('abductor', 'Abductores en máquina', 'gluteos', 'gym', 1, 'reps', 15, '🦋', 'Abre las piernas contra la resistencia y vuelve lento.');
E('pressmaq', 'Press de pecho en máquina', 'pecho', 'gym', 1, 'reps', 12, '🏗️', 'Espalda pegada al respaldo, empuja las asas al frente sin bloquear los codos.');
E('jalon', 'Jalón al pecho', 'espalda', 'gym', 1, 'reps', 12, '🪂', 'Jala la barra hasta la clavícula llevando los codos hacia abajo y atrás.');
E('remomaq', 'Remo en máquina', 'espalda', 'gym', 1, 'reps', 12, '🛶', 'Pecho al frente, jala hacia ti juntando los omóplatos.');
E('presshmaq', 'Press de hombros en máquina', 'hombros', 'gym', 1, 'reps', 10, '🛸', 'Empuja las asas hacia arriba con la espalda apoyada.');
E('triceppolea', 'Tríceps en polea', 'brazos', 'gym', 1, 'reps', 12, '🪢', 'Codos pegados al cuerpo, empuja la cuerda hacia abajo y estira del todo.');
E('caminadora', 'Caminadora inclinada', 'cardio', 'gym', 0, 'time', 300, '🏃', 'Sube la inclinación a 6–10% y camina a paso firme. Respira por la nariz si puedes.', 'f');
E('bici', 'Bicicleta estática', 'cardio', 'gym', 0, 'time', 300, '🚴', 'Pedalea a un ritmo en el que puedas hablar. Sube resistencia cada minuto.', 'f');
E('eliptica', 'Elíptica', 'cardio', 'gym', 0, 'time', 300, '🌀', 'Movimiento fluido con brazos y piernas, sin encorvarte.', 'f');

/* --- más gimnasio (barras, máquinas, poleas, Smith) --- */
E('hack', 'Sentadilla hack en máquina', 'piernas', 'gym', 1, 'reps', 10, '🛷', 'Espalda pegada al respaldo, baja controlado hasta que los muslos queden paralelos y empuja con todo el pie.');
E('smithsq', 'Sentadilla en Smith', 'piernas', 'gym', 1, 'reps', 10, '🏗️', 'Pies un poco adelantados bajo la barra. Baja con el pecho arriba y sube empujando el suelo.');
E('sentbarra', 'Sentadilla con barra', 'piernas', 'gym', 2, 'reps', 8, '🏋️‍♀️', 'Barra sobre la parte alta de la espalda, core firme. Baja hasta que los muslos queden paralelos y sube explosivo.');
E('curlfem2', 'Curl femoral sentado', 'piernas', 'gym', 1, 'reps', 12, '🪑', 'Ajusta el respaldo y baja el rodillo con los talones, sin despegar la cadera del asiento.');
E('gemelos', 'Elevación de gemelos de pie', 'piernas', 'gym', 1, 'reps', 15, '🦶', 'Hombros bajo las almohadillas. Sube a puntas lo más alto que puedas y baja estirando bien.');
E('zancbarra', 'Zancadas caminando con barra', 'piernas', 'gym', 2, 'reps', 10, '🚶‍♂️', 'Barra en la espalda alta, pasos largos alternando. Rodilla de atrás casi al suelo en cada paso.');
E('rdlbarra', 'Peso muerto rumano con barra', 'gluteos', 'gym', 2, 'reps', 10, '🌲', 'Barra pegada a las piernas, cadera atrás con la espalda plana. Siente el estiramiento atrás del muslo y sube apretando glúteos.');
E('pesomuerto', 'Peso muerto con barra', 'gluteos', 'gym', 3, 'reps', 6, '⚰️', 'Barra sobre el medio del pie, espalda neutra. Empuja el suelo y estira la cadera al subir. Técnica antes que peso.');
E('cabledl', 'Peso muerto en polea', 'gluteos', 'gym', 1, 'reps', 12, '🪢', 'Con la polea baja entre las piernas, lleva la cadera atrás y vuelve apretando glúteos.');
E('hiperext', 'Hiperextensiones', 'gluteos', 'gym', 1, 'reps', 12, '🛟', 'Cadera apoyada en el banco, baja el torso con la espalda recta y sube apretando glúteos sin arquear de más.');
E('pressbanca', 'Press de banca con barra', 'pecho', 'gym', 2, 'reps', 8, '🏋️', 'Omóplatos juntos, pies firmes. Baja la barra al pecho con control y empuja hacia arriba.');
E('pressinc', 'Press inclinado con mancuernas', 'pecho', 'db', 1, 'reps', 10, '📐', 'En banco inclinado, empuja las mancuernas arriba juntándolas un poco y baja hasta sentir el pecho.');
E('pressbancadb', 'Press de banca con mancuernas', 'pecho', 'db', 1, 'reps', 10, '🛋️', 'Acostado en el banco, baja las mancuernas a los lados del pecho y empuja juntándolas arriba.');
E('peck', 'Aperturas en máquina (peck deck)', 'pecho', 'gym', 1, 'reps', 12, '🦋', 'Codos a la altura del pecho, junta los brazos al frente apretando el pecho y vuelve lento.');
E('cruce', 'Cruce de poleas', 'pecho', 'gym', 2, 'reps', 12, '🦅', 'Poleas altas, un pie adelante. Lleva las manos al centro frente a ti como un abrazo y vuelve controlado.');
E('smithbanca', 'Press de pecho en Smith', 'pecho', 'gym', 1, 'reps', 10, '🛡️', 'Banco plano bajo la barra guiada. Baja al pecho y empuja sin bloquear los codos.');
E('pressincmaq', 'Press inclinado en máquina', 'pecho', 'gym', 1, 'reps', 10, '📈', 'Espalda pegada al respaldo, empuja las asas hacia arriba y adelante sin encoger los hombros.');
E('remopolea', 'Remo en polea baja', 'espalda', 'gym', 1, 'reps', 12, '🚣‍♀️', 'Sentado con el pecho erguido, jala el agarre hacia el abdomen juntando los omóplatos.');
E('jalonest', 'Jalón agarre cerrado', 'espalda', 'gym', 1, 'reps', 12, '🪂', 'Agarre estrecho, jala hacia el pecho alto sacando el pecho. Sube controlado.');
E('remobarra', 'Remo con barra', 'espalda', 'gym', 2, 'reps', 8, '🚣', 'Torso inclinado casi paralelo, espalda recta. Jala la barra al abdomen y baja lento.');
E('remot', 'Remo en T', 'espalda', 'gym', 2, 'reps', 10, '🔱', 'Pecho al frente, jala el mango hacia el abdomen y aprieta la espalda arriba.');
E('pullover', 'Jalón con brazos rectos', 'espalda', 'gym', 1, 'reps', 12, '🪃', 'En polea alta, con los brazos casi rectos baja la barra hasta los muslos sintiendo los dorsales.');
E('remoalto', 'Remo alto en máquina', 'espalda', 'gym', 1, 'reps', 12, '🛶', 'Pecho apoyado, jala las asas hacia ti con los codos pegados al cuerpo.');
E('facepull', 'Face pull', 'hombros', 'gym', 1, 'reps', 15, '🎯', 'Polea alta con cuerda. Jala hacia la cara abriendo los codos. Excelente para hombros y postura.');
E('laterpolea', 'Elevación lateral en polea', 'hombros', 'gym', 1, 'reps', 12, '🕊️', 'Polea baja, sube el brazo al costado hasta la altura del hombro sin balanceo.');
E('pajaromaq', 'Pájaros en máquina', 'hombros', 'gym', 1, 'reps', 12, '🐦', 'Pecho contra el respaldo, abre los brazos hacia atrás apretando la parte trasera del hombro.');
E('pressmilitar', 'Press militar con barra', 'hombros', 'gym', 2, 'reps', 8, '🎖️', 'De pie, glúteos y abdomen firmes. Empuja la barra sobre la cabeza sin arquear la espalda.');
E('presssmithh', 'Press de hombros en Smith', 'hombros', 'gym', 1, 'reps', 10, '🗼', 'Sentado bajo la barra guiada, empuja hacia arriba y baja hasta la altura de la barbilla.');
E('frontal', 'Elevación frontal con mancuerna', 'hombros', 'db', 1, 'reps', 12, '🙋', 'Sube las mancuernas al frente hasta la altura de los hombros, lento, sin balancear el cuerpo.');
E('pajarodb', 'Pájaros con mancuernas', 'hombros', 'db', 1, 'reps', 12, '🪽', 'Torso inclinado, abre los brazos a los lados apretando los omóplatos.');
E('curlpolea', 'Curl de bíceps en polea', 'brazos', 'gym', 1, 'reps', 12, '💪', 'Codos pegados, sube la barra con la polea baja. La tensión es constante.');
E('predicador', 'Curl predicador en máquina', 'brazos', 'gym', 1, 'reps', 10, '🙏', 'Brazos apoyados en el cojín, sube sin despegar los codos y baja despacio.');
E('curlmart', 'Curl martillo', 'brazos', 'db', 1, 'reps', 12, '🔨', 'Palmas mirándose, sube las mancuernas sin mover los codos.');
E('curlbarra', 'Curl con barra', 'brazos', 'gym', 1, 'reps', 10, '🏋️', 'De pie, codos pegados, sube la barra hasta el pecho y baja controlado.');
E('fondosmaq', 'Fondos en máquina', 'brazos', 'gym', 1, 'reps', 10, '⬇️', 'Empuja las asas hacia abajo hasta estirar los codos y vuelve despacio. Trabaja tríceps.');
E('cuerdatri', 'Tríceps con cuerda', 'brazos', 'gym', 1, 'reps', 12, '🪢', 'Codos pegados, empuja la cuerda hacia abajo abriendo las manos al final.');
E('tricmaq', 'Extensión de tríceps en máquina', 'brazos', 'gym', 1, 'reps', 12, '🔧', 'Estira los brazos contra la resistencia sin mover los hombros.');
E('crunchpolea', 'Crunch en polea', 'core', 'gym', 1, 'reps', 15, '🍫', 'De rodillas frente a la polea, redondea el torso llevando los codos hacia los muslos.');
E('crunchmaq', 'Crunch en máquina', 'core', 'gym', 1, 'reps', 15, '⚙️', 'Flexiona el tronco contra la resistencia apretando el abdomen y vuelve lento.');
E('pallof', 'Press Pallof', 'core', 'gym', 1, 'reps', 12, '🧭', 'De lado a la polea, empuja el agarre al frente y no dejes que te gire. Core de acero.');
E('elevpiernas', 'Elevación de rodillas en paralelas', 'core', 'gym', 2, 'reps', 10, '🦵', 'Apoyado en los antebrazos, sube las rodillas al pecho sin balancearte.');
E('remoerg', 'Remo ergómetro', 'cardio', 'gym', 1, 'time', 300, '🚣', 'Empuja con las piernas primero, luego tronco y brazos. Cardio de cuerpo completo.', 'f');
E('escalera', 'Escaladora (stairmaster)', 'cardio', 'gym', 1, 'time', 300, '🪜', 'Sube a ritmo constante sin apoyarte en las barras. Quema muchísimo y tonifica glúteos.', 'f');
E('trotar', 'Trote en caminadora', 'cardio', 'gym', 2, 'time', 240, '🏃‍♀️', 'Trote suave en el que puedas hablar. Alterna 1 min rápido y 1 min suave.', 'f');

/* ============ Plantillas de día ============ */
const DAYTPL = {
  full:  { n: 'Cuerpo completo', e: '💫', g: ['piernas', 'pecho', 'espalda', 'gluteos', 'core', 'hombros', 'piernas', 'brazos'] },
  lower: { n: 'Piernas y glúteos', e: '🍑', g: ['piernas', 'gluteos', 'piernas', 'gluteos', 'core', 'piernas', 'core'] },
  upper: { n: 'Parte superior', e: '💪', g: ['pecho', 'espalda', 'hombros', 'brazos', 'pecho', 'espalda', 'core'] },
  fun:   { n: 'Cardio sin aburrirte', e: '🕺', g: [] }
};
const SPLITS = { 2: ['full', 'full'], 3: ['full', 'fun', 'full'], 4: ['lower', 'upper', 'fun', 'full'], 5: ['lower', 'upper', 'fun', 'lower', 'upper'], 6: ['lower', 'upper', 'fun', 'lower', 'upper', 'fun'] };
const WEEKDAYS = { 2: [1, 4], 3: [1, 3, 5], 4: [1, 2, 4, 5], 5: [1, 2, 3, 5, 6], 6: [1, 2, 3, 4, 5, 6] };
const GROUPS = { piernas: ['🦵', 'Piernas'], gluteos: ['🍑', 'Glúteos'], pecho: ['💥', 'Pecho'], espalda: ['🪽', 'Espalda'], hombros: ['🙆', 'Hombros'], brazos: ['💪', 'Brazos'], core: ['🧱', 'Abdomen'], cardio: ['❤️‍🔥', 'Cardio'] };

/* ============ Opciones del onboarding ============ */
const GOALS = {
  bajar:   { e: '🔥', t: 'Bajar de peso', d: 'Quemar grasa y sentirme más ligero/a' },
  tonif:   { e: '✨', t: 'Tonificar', d: 'Definir y verme firme' },
  musculo: { e: '🦁', t: 'Ganar músculo', d: 'Más fuerza y más volumen' },
  energia: { e: '⚡', t: 'Más energía y salud', d: 'Sentirme bien y moverme sin dolor' }
};
const BODIES = {
  tonificado: { e: '🌿', t: 'Delgado y definido', d: 'Cuerpo firme, ligero y estilizado' },
  atletico:   { e: '🏃', t: 'Atlético', d: 'Equilibrado: fuerte, ágil y en forma' },
  curvas:     { e: '🍑', t: 'Curvas y glúteos', d: 'Énfasis en piernas y glúteos' },
  fuerte:     { e: '🦁', t: 'Fuerte y marcado', d: 'Más hombros, espalda y brazos' }
};
const PAINS = {
  aburrido: '😴 Me aburre', nosequehacer: '🤷 No sé qué hacer', verguenza: '🙈 Me da vergüenza',
  cansancio: '🪫 Me cansa mucho', tiempo: '⏰ No tengo tiempo', dolor: '🦴 Me duelen las rodillas/espalda'
};

/* ============ Retos del día (micro-misiones) ============ */
const QUESTS = {
  m: [
    { t: 'Haz 15 sentadillas mientras esperas que algo se caliente', e: '🍳', xp: 30 },
    { t: 'Sube y baja escaleras 3 minutos', e: '🪜', xp: 35 },
    { t: 'Camina 10 minutos (vale ir por un café)', e: '🚶', xp: 35 },
    { t: '10 flexiones en la pared antes de bañarte', e: '🧱', xp: 30 },
    { t: 'Plancha 20 segundos... ¡solo 20!', e: '⏱️', xp: 30 },
    { t: 'Haz 20 elevaciones de talones lavando los platos', e: '🍽️', xp: 25 },
    { t: 'Levántate y camina 2 minutos, tres veces hoy', e: '⏰', xp: 35 },
    { t: 'Estírate 3 minutos antes de dormir', e: '🌙', xp: 25 }
  ],
  h: [
    { t: 'Toma 6 vasos de agua hoy', e: '💧', xp: 30 },
    { t: 'Come una fruta o verdura extra', e: '🍎', xp: 25 },
    { t: 'Deja lista tu ropa deportiva para mañana', e: '👟', xp: 20 },
    { t: 'Acuéstate a tu hora: dormir también es entrenar', e: '😴', xp: 30 },
    { t: 'Escribe 1 cosa que tu cuerpo hizo bien hoy', e: '📝', xp: 20 },
    { t: 'Respira profundo 1 minuto (4 segundos dentro, 6 fuera)', e: '🫁', xp: 20 }
  ],
  f: [
    { t: 'Baila UNA canción completa a todo volumen', e: '💃', xp: 40 },
    { t: 'Haz una playlist de 5 canciones para entrenar', e: '🎧', xp: 25 },
    { t: 'Boxea contra el espejo durante 1 minuto', e: '🥊', xp: 30 },
    { t: 'Reta a un amigo a hacer 10 sentadillas contigo', e: '🤝', xp: 35 },
    { t: 'Baila mientras cocinas o limpias (5 minutos)', e: '🧹', xp: 40 },
    { t: 'Camina escuchando música o un podcast nuevo', e: '🎶', xp: 30 }
  ]
};

/* ============ Ruleta de mini-retos ============ */
const SPIN = [
  { t: 'Baile loco', e: '💃', s: 90, d: 'Pon música y muévete sin parar. Cero vergüenza.' },
  { t: 'Plancha épica', e: '🧱', s: 30, d: 'Antebrazos al suelo, cuerpo recto. ¡Aguanta!' },
  { t: 'Sentadillas express', e: '🦵', s: 60, d: 'Todas las que puedas con buena forma.' },
  { t: 'Boxeo fantasma', e: '🥊', s: 90, d: 'Jab, directo, gancho… ¡sin parar!' },
  { t: 'Rodillas al cielo', e: '⬆️', s: 60, d: 'Sube las rodillas alternando a buen ritmo.' },
  { t: 'Estiramiento zen', e: '🧘', s: 90, d: 'Estira lo que más tenso sientas. Respira.' },
  { t: 'Puente de glúteos', e: '🌉', s: 60, d: 'Sube la cadera y aprieta. Lento y firme.' },
  { t: 'Marcha heroica', e: '🚶', s: 120, d: 'Camina por la casa con paso de superhéroe.' },
  { t: 'Flamenco', e: '🦩', s: 60, d: 'Equilíbrate en un pie 30 s y cambia de pie.' },
  { t: 'Flexiones valientes', e: '💥', s: 45, d: 'En la pared, rodillas o suelo. ¡Tú eliges!' },
  { t: 'Escaladores turbo', e: '🧗', s: 45, d: 'Rodillas al pecho a buen ritmo.' },
  { t: 'Superman', e: '🦸', s: 45, d: 'Boca abajo: levanta brazos y piernas.' }
];

/* ============ Frases de Chispa ============ */
const SAYS = {
  sleepy: ['Te extrañé. Volver es lo más valiente. Hagamos algo chiquito 🌱', 'Sin culpa: hoy empezamos de nuevo. 5 minutos y listo.', 'Cada regreso cuenta como victoria. ¿Un mini-reto?'],
  done: ['¡Misión cumplida! Tu cuerpo ya lo está agradeciendo 🔥', 'Hoy ya ganaste. Descansa orgulloso/a.', '¡Eres imparable! Mañana seguimos con esta energía.'],
  plan: ['Hoy toca moverse un poquito. Yo te acompaño.', 'No tiene que ser perfecto. Solo tiene que ser hoy.', 'Empezar es lo difícil… y ya estás aquí 💪', '¿Solo 5 minutos? Casi siempre terminas haciendo más.'],
  rest: ['Hoy es día de descanso. Descansar también construye músculo 😴', 'Descanso activo: un paseo o un baile y listo.', 'Tu cuerpo se está reparando. ¡Hidrátate!']
};
const LEVELS = ['Brasita', 'Chispa', 'Llama', 'Fuego', 'Incendio', 'Supernova', 'Estrella', 'Leyenda'];
