// Generador de ejercicios de SQL. Los comprueba un SQLite de verdad, dentro del navegador
// La lógica la escribió Claude para Marcos. Se carga solo en su página.
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pick = a => a[Math.floor(Math.random()*a.length)];
const mmss = ms => { const s = Math.floor(ms/1000); return Math.floor(s/60) + ':' + String(s%60).padStart(2,'0'); };
const store = { get(k,d){ try { const v = localStorage.getItem(k); return v === null ? d : v; } catch(e){ return d; } }, set(k,v){ try { localStorage.setItem(k,v); } catch(e){} } };
const C = n => '<code>' + esc(n) + '</code>';

/* ---------- exercise bank ----------
   cols: n name, t INTEGER|TEXT|REAL|DATE, pk, nn (NOT NULL), uq (UNIQUE), def (DEFAULT), chk (values the CHECK must reject)
   fks: col, ref table, rc ref column, del / upd expected action
   rows: two valid rows used to test the constraints by inserting */
const EX = [
 {id:'b1',cat:'basico',title:'Socios del gimnasio',
  text:'<p>Crea la tabla <code>socios</code> con estas columnas:</p><ul><li><code>id</code>: entero, clave primaria.</li><li><code>nombre</code>: texto, obligatorio.</li><li><code>email</code>: texto.</li></ul>',
  tables:[{name:'socios',cols:[{n:'id',t:'INTEGER',pk:1},{n:'nombre',t:'TEXT',nn:1},{n:'email',t:'TEXT'}],rows:[{id:1,nombre:'Ana',email:'ana@fitlife.es'},{id:2,nombre:'Luis',email:'luis@fitlife.es'}]}],
  hints:['Empieza con CREATE TABLE socios ( … ); y separa cada columna con una coma.','La clave primaria entera es INTEGER PRIMARY KEY, y obligatorio es NOT NULL.'],
  sol:'CREATE TABLE socios (\n  id INTEGER PRIMARY KEY,\n  nombre TEXT NOT NULL,\n  email TEXT\n);'},
 {id:'b2',cat:'basico',title:'Tu colección de vinilos',
  text:'<p>Crea la tabla <code>vinilos</code>:</p><ul><li><code>id</code>: entero, clave primaria.</li><li><code>titulo</code> y <code>artista</code>: texto, los dos obligatorios.</li><li><code>anyo</code>: entero.</li><li><code>precio</code>: número con decimales.</li></ul>',
  tables:[{name:'vinilos',cols:[{n:'id',t:'INTEGER',pk:1},{n:'titulo',t:'TEXT',nn:1},{n:'artista',t:'TEXT',nn:1},{n:'anyo',t:'INTEGER'},{n:'precio',t:'REAL'}],rows:[{id:1,titulo:'Disco A',artista:'Artista A',anyo:1958,precio:29.99},{id:2,titulo:'Disco B',artista:'Artista B',anyo:1956,precio:27.5}]}],
  hints:['Los números con decimales son REAL.','Cada columna obligatoria lleva su propio NOT NULL.'],
  sol:'CREATE TABLE vinilos (\n  id INTEGER PRIMARY KEY,\n  titulo TEXT NOT NULL,\n  artista TEXT NOT NULL,\n  anyo INTEGER,\n  precio REAL\n);'},
 {id:'b3',cat:'basico',title:'Montañas rusas',
  text:'<p>Crea la tabla <code>montanas_rusas</code>:</p><ul><li><code>id</code>: entero, clave primaria.</li><li><code>nombre</code>: texto, obligatorio.</li><li><code>altura</code> y <code>velocidad</code>: números con decimales.</li><li><code>inversiones</code>: entero.</li></ul>',
  tables:[{name:'montanas_rusas',cols:[{n:'id',t:'INTEGER',pk:1},{n:'nombre',t:'TEXT',nn:1},{n:'altura',t:'REAL'},{n:'velocidad',t:'REAL'},{n:'inversiones',t:'INTEGER'}],rows:[{id:1,nombre:'Coaster A',altura:33,velocidad:90,inversiones:5},{id:2,nombre:'Coaster B',altura:60,velocidad:110,inversiones:0}]}],
  hints:['Sin tildes ni eñes en los nombres de tablas y columnas: montanas_rusas.','altura y velocidad son REAL; inversiones, INTEGER.'],
  sol:'CREATE TABLE montanas_rusas (\n  id INTEGER PRIMARY KEY,\n  nombre TEXT NOT NULL,\n  altura REAL,\n  velocidad REAL,\n  inversiones INTEGER\n);'},
 {id:'b4',cat:'basico',title:'Alumnos con DNI',
  text:'<p>Crea la tabla <code>alumnos</code>:</p><ul><li><code>dni</code>: texto, clave primaria.</li><li><code>nombre</code>: texto, obligatorio.</li><li><code>fecha_nacimiento</code>: fecha.</li></ul>',
  tables:[{name:'alumnos',cols:[{n:'dni',t:'TEXT',pk:1},{n:'nombre',t:'TEXT',nn:1},{n:'fecha_nacimiento',t:'DATE'}],rows:[{dni:'11111111A',nombre:'Marcos',fecha_nacimiento:'2009-05-10'},{dni:'22222222B',nombre:'Lucía',fecha_nacimiento:'2008-11-02'}]}],
  hints:['El DNI lleva una letra, así que es TEXT, no INTEGER.','Para fechas puedes usar DATE (SQLite las guarda como texto, por ejemplo \'2009-05-10\').'],
  sol:'CREATE TABLE alumnos (\n  dni TEXT PRIMARY KEY,\n  nombre TEXT NOT NULL,\n  fecha_nacimiento DATE\n);',
  notes:['Truco de SQLite: una clave primaria que no es INTEGER admite NULL si no le pones NOT NULL. Por eso muchos escriben dni TEXT PRIMARY KEY NOT NULL.']},
 {id:'b5',cat:'basico',title:'Videojuegos',
  text:'<p>Crea la tabla <code>videojuegos</code>:</p><ul><li><code>id</code>: entero, clave primaria.</li><li><code>titulo</code> y <code>plataforma</code>: texto, obligatorios.</li><li><code>lanzamiento</code>: fecha.</li></ul>',
  tables:[{name:'videojuegos',cols:[{n:'id',t:'INTEGER',pk:1},{n:'titulo',t:'TEXT',nn:1},{n:'plataforma',t:'TEXT',nn:1},{n:'lanzamiento',t:'DATE'}],rows:[{id:1,titulo:'Juego A',plataforma:'PS5',lanzamiento:'2026-05-26'},{id:2,titulo:'Juego B',plataforma:'PC',lanzamiento:'2024-01-10'}]}],
  hints:['Cuatro columnas, separadas por comas, y la última sin coma.'],
  sol:'CREATE TABLE videojuegos (\n  id INTEGER PRIMARY KEY,\n  titulo TEXT NOT NULL,\n  plataforma TEXT NOT NULL,\n  lanzamiento DATE\n);'},

 {id:'r1',cat:'restric',title:'Usuarios de una web',
  text:'<p>Crea la tabla <code>usuarios</code>:</p><ul><li><code>id</code>: entero, clave primaria.</li><li><code>usuario</code>: texto, obligatorio y que no se pueda repetir.</li><li><code>contrasena</code>: texto, obligatorio.</li><li><code>activo</code>: entero que vale 1 si no se indica nada.</li></ul>',
  tables:[{name:'usuarios',cols:[{n:'id',t:'INTEGER',pk:1},{n:'usuario',t:'TEXT',nn:1,uq:1},{n:'contrasena',t:'TEXT',nn:1},{n:'activo',t:'INTEGER',def:1}],rows:[{id:1,usuario:'marcos',contrasena:'x1',activo:1},{id:2,usuario:'lucia',contrasena:'x2',activo:0}]}],
  hints:['«Que no se pueda repetir» es UNIQUE.','«Vale 1 si no se indica nada» es DEFAULT 1.'],
  sol:'CREATE TABLE usuarios (\n  id INTEGER PRIMARY KEY,\n  usuario TEXT UNIQUE NOT NULL,\n  contrasena TEXT NOT NULL,\n  activo INTEGER DEFAULT 1\n);'},
 {id:'r2',cat:'restric',title:'Productos de la tienda',
  text:'<p>Crea la tabla <code>productos</code>:</p><ul><li><code>id</code>: entero, clave primaria.</li><li><code>nombre</code>: texto, obligatorio.</li><li><code>precio</code>: número con decimales, obligatorio y mayor que 0.</li><li><code>stock</code>: entero, 0 por defecto y nunca negativo.</li></ul>',
  tables:[{name:'productos',cols:[{n:'id',t:'INTEGER',pk:1},{n:'nombre',t:'TEXT',nn:1},{n:'precio',t:'REAL',nn:1,chk:[0,-5]},{n:'stock',t:'INTEGER',def:0,chk:[-1]}],rows:[{id:1,nombre:'Ratón',precio:19.9,stock:10},{id:2,nombre:'Teclado',precio:35,stock:0}]}],
  hints:['Las condiciones van con CHECK (…): por ejemplo CHECK (precio > 0).','«Nunca negativo» es CHECK (stock >= 0), y el 0 por defecto, DEFAULT 0.'],
  sol:'CREATE TABLE productos (\n  id INTEGER PRIMARY KEY,\n  nombre TEXT NOT NULL,\n  precio REAL NOT NULL CHECK (precio > 0),\n  stock INTEGER DEFAULT 0 CHECK (stock >= 0)\n);'},
 {id:'r3',cat:'restric',title:'Socios de FitLife',
  text:'<p>Crea la tabla <code>socios</code>:</p><ul><li><code>dni</code>: texto, clave primaria.</li><li><code>nombre</code>: texto, obligatorio.</li><li><code>edad</code>: entero, como mínimo 16.</li><li><code>cuota</code>: número con decimales, 30 por defecto.</li></ul>',
  tables:[{name:'socios',cols:[{n:'dni',t:'TEXT',pk:1},{n:'nombre',t:'TEXT',nn:1},{n:'edad',t:'INTEGER',chk:[15,3]},{n:'cuota',t:'REAL',def:30}],rows:[{dni:'11111111A',nombre:'Ana',edad:20,cuota:30},{dni:'22222222B',nombre:'Luis',edad:16,cuota:25}]}],
  hints:['«Como mínimo 16» es CHECK (edad >= 16): ojo, mayor o igual.','La cuota por defecto: DEFAULT 30.'],
  sol:'CREATE TABLE socios (\n  dni TEXT PRIMARY KEY,\n  nombre TEXT NOT NULL,\n  edad INTEGER CHECK (edad >= 16),\n  cuota REAL DEFAULT 30\n);'},
 {id:'r4',cat:'restric',title:'Parques de atracciones',
  text:'<p>Crea la tabla <code>parques</code>:</p><ul><li><code>id</code>: entero, clave primaria.</li><li><code>nombre</code>: texto, obligatorio y sin repetirse.</li><li><code>pais</code>: texto, obligatorio, \'España\' por defecto.</li><li><code>apertura</code>: entero (el año), desde 1800 en adelante.</li></ul>',
  tables:[{name:'parques',cols:[{n:'id',t:'INTEGER',pk:1},{n:'nombre',t:'TEXT',nn:1,uq:1},{n:'pais',t:'TEXT',nn:1,def:'España'},{n:'apertura',t:'INTEGER',chk:[1500,1799]}],rows:[{id:1,nombre:'Parque A',pais:'España',apertura:2000},{id:2,nombre:'Parque B',pais:'Bélgica',apertura:1950}]}],
  hints:['Un texto por defecto va entre comillas simples: DEFAULT \'España\'.','Una columna puede llevar varias cosas a la vez: TEXT NOT NULL DEFAULT \'España\'.'],
  sol:'CREATE TABLE parques (\n  id INTEGER PRIMARY KEY,\n  nombre TEXT UNIQUE NOT NULL,\n  pais TEXT NOT NULL DEFAULT \'España\',\n  apertura INTEGER CHECK (apertura >= 1800)\n);'},
 {id:'r5',cat:'restric',title:'Atracciones con normas',
  text:'<p>Crea la tabla <code>atracciones</code>:</p><ul><li><code>id</code>: entero, clave primaria.</li><li><code>nombre</code>: texto, obligatorio.</li><li><code>tipo</code>: texto, obligatorio, y solo puede ser \'montaña rusa\', \'agua\' o \'familiar\'.</li><li><code>altura_minima</code>: entero en cm, 100 por defecto y como mínimo 90.</li></ul>',
  tables:[{name:'atracciones',cols:[{n:'id',t:'INTEGER',pk:1},{n:'nombre',t:'TEXT',nn:1},{n:'tipo',t:'TEXT',nn:1,chk:['circo','noria']},{n:'altura_minima',t:'INTEGER',def:100,chk:[50,89]}],rows:[{id:1,nombre:'Atracción A',tipo:'montaña rusa',altura_minima:120},{id:2,nombre:'Atracción B',tipo:'agua',altura_minima:90}]}],
  hints:['Para una lista de valores permitidos: CHECK (tipo IN (\'montaña rusa\', \'agua\', \'familiar\')).','altura_minima INTEGER DEFAULT 100 CHECK (altura_minima >= 90)'],
  sol:'CREATE TABLE atracciones (\n  id INTEGER PRIMARY KEY,\n  nombre TEXT NOT NULL,\n  tipo TEXT NOT NULL CHECK (tipo IN (\'montaña rusa\', \'agua\', \'familiar\')),\n  altura_minima INTEGER DEFAULT 100 CHECK (altura_minima >= 90)\n);'},

 {id:'f1',cat:'fk',title:'Pagos de los socios',
  setup:"CREATE TABLE socios (\n  id INTEGER PRIMARY KEY,\n  nombre TEXT NOT NULL\n);\nINSERT INTO socios VALUES (1, 'Ana'), (2, 'Luis');",
  text:'<p>Crea la tabla <code>pagos</code>:</p><ul><li><code>id</code>: entero, clave primaria.</li><li><code>id_socio</code>: entero, obligatorio, que apunta a <code>socios(id)</code>. Si se borra un socio, se borran sus pagos.</li><li><code>importe</code>: número con decimales, obligatorio.</li><li><code>fecha</code>: fecha.</li></ul>',
  tables:[{name:'pagos',cols:[{n:'id',t:'INTEGER',pk:1},{n:'id_socio',t:'INTEGER',nn:1},{n:'importe',t:'REAL',nn:1},{n:'fecha',t:'DATE'}],fks:[{col:'id_socio',ref:'socios',rc:'id',del:'CASCADE'}],rows:[{id:1,id_socio:1,importe:30,fecha:'2026-12-01'},{id:2,id_socio:2,importe:25,fecha:'2026-12-02'}]}],
  hints:['La clave ajena va al final: FOREIGN KEY (id_socio) REFERENCES socios(id).','«Si se borra el socio, se borran sus pagos» es ON DELETE CASCADE.'],
  sol:'CREATE TABLE pagos (\n  id INTEGER PRIMARY KEY,\n  id_socio INTEGER NOT NULL,\n  importe REAL NOT NULL,\n  fecha DATE,\n  FOREIGN KEY (id_socio) REFERENCES socios(id)\n    ON DELETE CASCADE\n);'},
 {id:'f2',cat:'fk',title:'Préstamos de la biblioteca',
  setup:"CREATE TABLE libros (\n  id INTEGER PRIMARY KEY,\n  titulo TEXT NOT NULL\n);\nINSERT INTO libros VALUES (1, 'Libro A'), (2, 'Libro B');",
  text:'<p>Crea la tabla <code>prestamos</code>:</p><ul><li><code>id</code>: entero, clave primaria.</li><li><code>id_libro</code>: entero que apunta a <code>libros(id)</code>. Si se borra el libro, el préstamo se queda, pero sin libro (vacío).</li><li><code>lector</code>: texto, obligatorio.</li><li><code>fecha_prestamo</code>: fecha, obligatoria.</li></ul>',
  tables:[{name:'prestamos',cols:[{n:'id',t:'INTEGER',pk:1},{n:'id_libro',t:'INTEGER'},{n:'lector',t:'TEXT',nn:1},{n:'fecha_prestamo',t:'DATE',nn:1}],fks:[{col:'id_libro',ref:'libros',rc:'id',del:'SET NULL'}],rows:[{id:1,id_libro:1,lector:'Marcos',fecha_prestamo:'2026-12-01'},{id:2,id_libro:2,lector:'Lucía',fecha_prestamo:'2026-12-02'}]}],
  hints:['«Se queda sin libro» quiere decir que la clave ajena pasa a NULL: ON DELETE SET NULL.','Por eso id_libro no puede ser NOT NULL.'],
  sol:'CREATE TABLE prestamos (\n  id INTEGER PRIMARY KEY,\n  id_libro INTEGER,\n  lector TEXT NOT NULL,\n  fecha_prestamo DATE NOT NULL,\n  FOREIGN KEY (id_libro) REFERENCES libros(id)\n    ON DELETE SET NULL\n);'},
 {id:'f3',cat:'fk',title:'Montañas rusas con parque y fabricante',
  setup:"CREATE TABLE parques (\n  id INTEGER PRIMARY KEY,\n  nombre TEXT NOT NULL\n);\nCREATE TABLE fabricantes (\n  id INTEGER PRIMARY KEY,\n  nombre TEXT UNIQUE NOT NULL\n);\nINSERT INTO parques VALUES (1, 'Parque A'), (2, 'Parque B');\nINSERT INTO fabricantes VALUES (1, 'Mack Rides'), (2, 'B&M');",
  text:'<p>Crea la tabla <code>montanas_rusas</code>:</p><ul><li><code>id</code>: entero, clave primaria.</li><li><code>nombre</code>: texto, obligatorio.</li><li><code>altura</code>: número con decimales, mayor que 0.</li><li><code>id_parque</code>: entero, obligatorio, que apunta a <code>parques(id)</code>. Si cierra el parque, se borran sus montañas rusas.</li><li><code>id_fabricante</code>: entero que apunta a <code>fabricantes(id)</code>. Si se borra el fabricante, se queda vacío, y si cambia su id, se actualiza solo.</li></ul>',
  tables:[{name:'montanas_rusas',cols:[{n:'id',t:'INTEGER',pk:1},{n:'nombre',t:'TEXT',nn:1},{n:'altura',t:'REAL',chk:[0,-10]},{n:'id_parque',t:'INTEGER',nn:1},{n:'id_fabricante',t:'INTEGER'}],fks:[{col:'id_parque',ref:'parques',rc:'id',del:'CASCADE'},{col:'id_fabricante',ref:'fabricantes',rc:'id',del:'SET NULL',upd:'CASCADE'}],rows:[{id:1,nombre:'Coaster A',altura:33,id_parque:1,id_fabricante:1},{id:2,nombre:'Coaster B',altura:60,id_parque:2,id_fabricante:2}]}],
  hints:['Son dos FOREIGN KEY, una por cada clave ajena, separadas por comas.','La segunda lleva dos acciones: ON DELETE SET NULL ON UPDATE CASCADE.'],
  sol:'CREATE TABLE montanas_rusas (\n  id INTEGER PRIMARY KEY,\n  nombre TEXT NOT NULL,\n  altura REAL CHECK (altura > 0),\n  id_parque INTEGER NOT NULL,\n  id_fabricante INTEGER,\n  FOREIGN KEY (id_parque) REFERENCES parques(id)\n    ON DELETE CASCADE,\n  FOREIGN KEY (id_fabricante) REFERENCES fabricantes(id)\n    ON DELETE SET NULL\n    ON UPDATE CASCADE\n);'},
 {id:'f4',cat:'fk',title:'Pedidos de clientes',
  setup:"CREATE TABLE clientes (\n  dni TEXT PRIMARY KEY,\n  nombre TEXT NOT NULL\n);\nINSERT INTO clientes VALUES ('11111111A', 'Ana'), ('22222222B', 'Luis');",
  text:'<p>Crea la tabla <code>pedidos</code>:</p><ul><li><code>id</code>: entero, clave primaria.</li><li><code>dni_cliente</code>: texto, obligatorio, que apunta a <code>clientes(dni)</code>. No se puede borrar un cliente que tenga pedidos, y si cambia su DNI, se actualiza en sus pedidos.</li><li><code>total</code>: número con decimales, nunca negativo.</li><li><code>fecha</code>: fecha, obligatoria.</li></ul>',
  tables:[{name:'pedidos',cols:[{n:'id',t:'INTEGER',pk:1},{n:'dni_cliente',t:'TEXT',nn:1},{n:'total',t:'REAL',chk:[-1]},{n:'fecha',t:'DATE',nn:1}],fks:[{col:'dni_cliente',ref:'clientes',rc:'dni',del:'RESTRICT',upd:'CASCADE'}],rows:[{id:1,dni_cliente:'11111111A',total:49.9,fecha:'2026-12-01'},{id:2,dni_cliente:'22222222B',total:0,fecha:'2026-12-02'}]}],
  hints:['«No se puede borrar si tiene pedidos» es ON DELETE RESTRICT.','La clave ajena es de texto, igual que la clave primaria a la que apunta: dni_cliente TEXT.'],
  sol:'CREATE TABLE pedidos (\n  id INTEGER PRIMARY KEY,\n  dni_cliente TEXT NOT NULL,\n  total REAL CHECK (total >= 0),\n  fecha DATE NOT NULL,\n  FOREIGN KEY (dni_cliente) REFERENCES clientes(dni)\n    ON DELETE RESTRICT\n    ON UPDATE CASCADE\n);'},
 {id:'f5',cat:'fk',title:'Matrículas (clave compuesta)',
  setup:"CREATE TABLE alumnos (\n  dni TEXT PRIMARY KEY,\n  nombre TEXT NOT NULL\n);\nCREATE TABLE asignaturas (\n  codigo TEXT PRIMARY KEY,\n  nombre TEXT NOT NULL\n);\nINSERT INTO alumnos VALUES ('11111111A', 'Marcos'), ('22222222B', 'Lucía');\nINSERT INTO asignaturas VALUES ('RL', 'Redes Locales'), ('SOM', 'Sistemas Operativos');",
  text:'<p>Crea la tabla <code>matriculas</code>, que dice qué alumno está en qué asignatura:</p><ul><li><code>dni</code>: texto, apunta a <code>alumnos(dni)</code>.</li><li><code>codigo</code>: texto, apunta a <code>asignaturas(codigo)</code>.</li><li><code>nota</code>: número con decimales, entre 0 y 10.</li><li>La clave primaria es la pareja <code>(dni, codigo)</code>. Si se borra el alumno o la asignatura, se borran sus matrículas.</li></ul>',
  tables:[{name:'matriculas',pk:['dni','codigo'],cols:[{n:'dni',t:'TEXT',pk:1},{n:'codigo',t:'TEXT',pk:1},{n:'nota',t:'REAL',chk:[-1,11]}],fks:[{col:'dni',ref:'alumnos',rc:'dni',del:'CASCADE'},{col:'codigo',ref:'asignaturas',rc:'codigo',del:'CASCADE'}],rows:[{dni:'11111111A',codigo:'RL',nota:9},{dni:'22222222B',codigo:'SOM',nota:7.5}]}],
  hints:['Una clave primaria de dos columnas se escribe al final: PRIMARY KEY (dni, codigo).','«Entre 0 y 10» es CHECK (nota BETWEEN 0 AND 10).'],
  sol:'CREATE TABLE matriculas (\n  dni TEXT,\n  codigo TEXT,\n  nota REAL CHECK (nota BETWEEN 0 AND 10),\n  PRIMARY KEY (dni, codigo),\n  FOREIGN KEY (dni) REFERENCES alumnos(dni)\n    ON DELETE CASCADE,\n  FOREIGN KEY (codigo) REFERENCES asignaturas(codigo)\n    ON DELETE CASCADE\n);'},

 {id:'a1',cat:'alter',title:'Añadir una columna',
  setup:"CREATE TABLE socios (\n  id INTEGER PRIMARY KEY,\n  nombre TEXT NOT NULL\n);\nINSERT INTO socios VALUES (1, 'Ana'), (2, 'Luis');",
  text:'<p>A la tabla <code>socios</code> le falta el teléfono. Añádele la columna <code>telefono</code> (texto) <b>sin borrar la tabla</b>.</p>',
  alter:{kind:'add',table:'socios',col:'telefono',t:'TEXT',rows:2},show:['socios'],
  hints:['Se hace con ALTER TABLE … ADD COLUMN …'],
  sol:'ALTER TABLE socios ADD COLUMN telefono TEXT;'},
 {id:'a2',cat:'alter',title:'Añadir una columna con valor por defecto',
  setup:"CREATE TABLE productos (\n  id INTEGER PRIMARY KEY,\n  nombre TEXT NOT NULL,\n  precio REAL\n);\nINSERT INTO productos VALUES (1, 'Ratón', 19.9), (2, 'Teclado', 35);",
  text:'<p>Añade a <code>productos</code> la columna <code>stock</code> (entero) que valga <b>0 por defecto</b>, sin borrar la tabla.</p>',
  alter:{kind:'add',table:'productos',col:'stock',t:'INTEGER',def:0,rows:2},show:['productos'],
  hints:['ALTER TABLE … ADD COLUMN admite DEFAULT igual que CREATE TABLE.'],
  sol:'ALTER TABLE productos ADD COLUMN stock INTEGER DEFAULT 0;'},
 {id:'a3',cat:'alter',title:'Renombrar una tabla',
  setup:"CREATE TABLE platos (\n  id INTEGER PRIMARY KEY,\n  nombre TEXT NOT NULL,\n  precio REAL\n);\nINSERT INTO platos VALUES (1, 'Paella', 14), (2, 'Fideuà', 13);",
  text:'<p>En el restaurante han decidido que la tabla <code>platos</code> se llame <code>carta</code>. Cámbiale el nombre sin perder los datos.</p>',
  alter:{kind:'renameTable',from:'platos',to:'carta',rows:2},show:['carta'],
  hints:['ALTER TABLE platos RENAME TO …'],
  sol:'ALTER TABLE platos RENAME TO carta;'},
 {id:'a4',cat:'alter',title:'Renombrar una columna',
  setup:"CREATE TABLE clientes (\n  dni TEXT PRIMARY KEY,\n  nombre TEXT NOT NULL,\n  tlf TEXT\n);\nINSERT INTO clientes VALUES ('11111111A', 'Ana', '600000000');",
  text:'<p>En <code>clientes</code>, la columna <code>tlf</code> tiene un nombre poco claro. Cámbiala a <code>telefono</code>.</p>',
  alter:{kind:'renameCol',table:'clientes',from:'tlf',to:'telefono',rows:1},show:['clientes'],
  hints:['ALTER TABLE … RENAME COLUMN … TO …'],
  sol:'ALTER TABLE clientes RENAME COLUMN tlf TO telefono;'},
 {id:'a5',cat:'alter',title:'Borrar una columna',
  setup:"CREATE TABLE clientes (\n  dni TEXT PRIMARY KEY,\n  nombre TEXT NOT NULL,\n  fax TEXT\n);\nINSERT INTO clientes VALUES ('11111111A', 'Ana', NULL), ('22222222B', 'Luis', '961000000');",
  text:'<p>Ya nadie usa fax. Borra la columna <code>fax</code> de <code>clientes</code> sin tocar el resto.</p>',
  alter:{kind:'dropCol',table:'clientes',col:'fax',keep:['dni','nombre'],rows:2},show:['clientes'],
  hints:['ALTER TABLE … DROP COLUMN …'],
  sol:'ALTER TABLE clientes DROP COLUMN fax;'},
 {id:'a6',cat:'alter',title:'Borrar una tabla sin errores',
  setup:"CREATE TABLE pruebas (\n  id INTEGER PRIMARY KEY,\n  dato TEXT\n);",
  text:'<p>Borra la tabla <code>pruebas</code>, pero de forma que el mismo comando <b>no dé error</b> si algún día la tabla ya no existe.</p>',
  alter:{kind:'dropTable',table:'pruebas'},show:[],
  hints:['Hay una forma de DROP TABLE que solo borra «si existe».'],
  sol:'DROP TABLE IF EXISTS pruebas;'},
 {id:'a7',cat:'alter',title:'Crear una tabla solo si no existe',
  text:'<p>Crea la tabla <code>config</code> con <code>clave</code> (texto, clave primaria) y <code>valor</code> (texto), pero de forma que el mismo comando <b>no dé error</b> si la tabla ya existe.</p>',
  tables:[{name:'config',cols:[{n:'clave',t:'TEXT',pk:1},{n:'valor',t:'TEXT'}],rows:[{clave:'tema',valor:'oscuro'},{clave:'idioma',valor:'es'}]}],
  again:true,
  hints:['CREATE TABLE tiene una versión con IF NOT EXISTS.'],
  sol:'CREATE TABLE IF NOT EXISTS config (\n  clave TEXT PRIMARY KEY,\n  valor TEXT\n);'}
];
/* ---------- DML and query exercises (GameZone) ---------- */
const GZ = `CREATE TABLE desarrolladoras (
  id_desarrolladora INTEGER PRIMARY KEY,
  nombre TEXT NOT NULL,
  pais TEXT
);
CREATE TABLE videojuegos (
  id INTEGER PRIMARY KEY,
  titulo TEXT NOT NULL,
  genero TEXT,
  precio REAL,
  stock INTEGER,
  fecha_lanzamiento DATE,
  id_desarrolladora INTEGER REFERENCES desarrolladoras(id_desarrolladora)
);
CREATE TABLE clientes (
  dni TEXT PRIMARY KEY,
  nombre TEXT NOT NULL,
  email TEXT
);
CREATE TABLE pedidos (
  id_pedido INTEGER PRIMARY KEY,
  fecha DATE,
  dni_cliente TEXT REFERENCES clientes(dni),
  id_videojuego INTEGER REFERENCES videojuegos(id),
  cantidad INTEGER
);
INSERT INTO desarrolladoras VALUES (1,'Rockstar Games','EEUU'),(2,'EA Sports','EEUU'),(3,'Mojang','Suecia'),(4,'Nintendo','Japón'),(5,'2K','EEUU'),(6,'Playground Games','Reino Unido'),(7,'Epic Games','EEUU'),(8,'FromSoftware','Japón');
INSERT INTO videojuegos VALUES
 (1,'GTA VI','Acción',89.99,50,'2026-11-19',1),
 (2,'FC 26','Deportes',69.99,0,'2025-09-25',2),
 (3,'Minecraft 2','Sandbox',29.99,30,'2026-01-15',3),
 (4,'Mario Kart World','Carreras',79.99,12,'2025-06-05',4),
 (5,'Red Dead Redemption 3','Acción',69.99,0,'2027-03-10',1),
 (6,'NBA 2K27','Deportes',59.99,25,'2026-09-04',5),
 (7,'Zelda: Echoes','Aventura',59.99,8,'2024-09-26',4),
 (8,'Forza Horizon 6','Carreras',69.99,15,'2026-10-02',6),
 (9,'Fortnite Pack','Acción',19.99,100,'2025-12-01',7),
 (10,'Stardew Valley','Simulación',14.99,40,'2016-02-26',NULL),
 (11,'Battlefield 7','Shooter',49.99,20,'2026-10-10',2);
INSERT INTO clientes VALUES ('11111111A','Ana Garcia','ana@email.com'),('22222222B','Luis Perez','luis@email.com'),('33333333C','Marta Ruiz','marta@email.com'),('44444444D','Pablo Soler','pablo@email.com'),('55555555E','Lucia Martin','lucia@email.com'),('66666666F','Jorge Vidal','jorge@email.com');
INSERT INTO pedidos VALUES (1,'2026-06-01','11111111A',1,1),(2,'2026-06-02','22222222B',2,2),(3,'2026-06-03','11111111A',3,1),(4,'2026-06-04','33333333C',1,1),(5,'2026-06-05','44444444D',4,2),(6,'2026-06-06','55555555E',7,1),(7,'2026-06-07','22222222B',6,2),(8,'2026-06-08','44444444D',9,3),(9,'2026-06-09','11111111A',4,1),(10,'2026-06-10','55555555E',10,2);`;
const GZT = ['videojuegos','desarrolladoras','clientes','pedidos'];
const VJ5 = `CREATE TABLE videojuegos (
  id INTEGER PRIMARY KEY,
  titulo TEXT NOT NULL,
  genero TEXT,
  precio REAL,
  stock INTEGER,
  fecha_lanzamiento DATE
);
INSERT INTO videojuegos VALUES
 (1,'GTA VI','Acción',79.99,50,'2026-11-19'),
 (2,'FC 26','Deportes',69.99,100,'2025-09-25'),
 (3,'Minecraft 2','Sandbox',29.99,30,'2026-01-15'),
 (4,'Red Dead Redemption 3','Acción',69.99,0,'2027-03-10'),
 (5,'NBA 2K27','Deportes',59.99,0,'2026-09-04');`;
const REST = `CREATE TABLE categorias (
  id_categoria INTEGER PRIMARY KEY,
  nombre TEXT
);
CREATE TABLE platos (
  id_plato INTEGER PRIMARY KEY,
  nombre TEXT,
  id_categoria INTEGER,
  FOREIGN KEY (id_categoria) REFERENCES categorias(id_categoria) ON DELETE CASCADE
);
INSERT INTO categorias VALUES (1,'Entrantes'),(2,'Postres'),(3,'Principales');
INSERT INTO platos VALUES (1,'Gazpacho',1),(2,'Croquetas',1),(3,'Paella',3),(4,'Tarta de queso',2);`;
const BIBLIO = `CREATE TABLE autores (
  id_autor INTEGER PRIMARY KEY,
  nombre TEXT
);
CREATE TABLE libros (
  isbn TEXT PRIMARY KEY,
  titulo TEXT,
  id_autor INTEGER,
  FOREIGN KEY (id_autor) REFERENCES autores(id_autor) ON DELETE SET NULL
);
INSERT INTO autores VALUES (1,'Gabriel García Márquez'),(2,'Isabel Allende');
INSERT INTO libros VALUES ('978-1','Cien años de soledad',1),('978-2','La casa de los espíritus',2),('978-3','El amor en los tiempos del cólera',1);`;
const VJCOLS = '<p class="lbl">Columnas: id, titulo, genero, precio, stock, fecha_lanzamiento.</p>';
const EX2 = [
 {id:'m1',cat:'dml',kind:'dml',setup:VJ5,check:['videojuegos'],title:'Llegan juegos nuevos',
  text:`<p>A la tienda acaban de llegar dos juegos. Insértalos en <code>videojuegos</code>:</p><ul><li>6 · 'Mario Kart World' · 'Carreras' · 79.99 · 12 · '2025-06-05'</li><li>7 · 'Zelda: Echoes' · 'Aventura' · 59.99 · 8 · '2024-09-26'</li></ul>` + VJCOLS,
  hints:['INSERT INTO videojuegos (id, titulo, genero, precio, stock, fecha_lanzamiento) VALUES (...), (...);','Textos y fechas entre comillas simples; los números, sin comillas.'],
  sol:`INSERT INTO videojuegos (id, titulo, genero, precio, stock, fecha_lanzamiento) VALUES
  (6, 'Mario Kart World', 'Carreras', 79.99, 12, '2025-06-05'),
  (7, 'Zelda: Echoes', 'Aventura', 59.99, 8, '2024-09-26');`},
 {id:'m2',cat:'dml',kind:'dml',setup:VJ5,check:['videojuegos'],title:'Sube el precio',
  text:`<p>El proveedor ha subido el precio de <b>GTA VI</b> a <b>89.99</b>. Actualízalo sin tocar los demás juegos.</p>` + VJCOLS,
  hints:['UPDATE videojuegos SET precio = ... WHERE ...;','Sin WHERE cambiarías el precio de todos los juegos.'],
  sol:`UPDATE videojuegos
SET precio = 89.99
WHERE titulo = 'GTA VI';`},
 {id:'m3',cat:'dml',kind:'dml',setup:VJ5,check:['videojuegos'],title:'Rebajas en dos columnas',
  text:`<p>Rebajas: <b>FC 26</b> pasa a costar <b>49.99</b> y solo le quedan <b>20</b> unidades. Cambia las dos cosas con una sola sentencia.</p>` + VJCOLS,
  hints:['En el SET se separan las columnas con comas: SET precio = ..., stock = ...'],
  sol:`UPDATE videojuegos
SET precio = 49.99, stock = 20
WHERE titulo = 'FC 26';`},
 {id:'m4',cat:'dml',kind:'dml',setup:VJ5,check:['videojuegos'],title:'Fuera de catálogo',
  text:`<p><b>Minecraft 2</b> deja de venderse. Bórralo de la tabla.</p>` + VJCOLS,
  hints:['DELETE FROM videojuegos WHERE ...;','¡Ojo! DELETE sin WHERE vacía la tabla entera.'],
  sol:`DELETE FROM videojuegos
WHERE titulo = 'Minecraft 2';`},
 {id:'m5',cat:'dml',kind:'dml',setup:VJ5,check:['videojuegos'],title:'Subida del 10 %',
  text:`<p>Todos los juegos del género <b>'Acción'</b> suben un <b>10 %</b>. Hazlo con una sola sentencia, calculando el precio nuevo a partir del antiguo.</p>` + VJCOLS,
  hints:['Puedes usar la propia columna en el SET: SET precio = precio * ...','Subir un 10 % es multiplicar por 1.10.'],
  sol:`UPDATE videojuegos
SET precio = precio * 1.10
WHERE genero = 'Acción';`},
 {id:'m6',cat:'dml',kind:'dml',setup:VJ5,check:['videojuegos'],title:'Limpieza de agotados',
  text:`<p>Borra de la tabla todos los juegos que tienen el <b>stock a 0</b>.</p>` + VJCOLS,
  hints:['La condición va sobre la columna stock.'],
  sol:`DELETE FROM videojuegos
WHERE stock = 0;`},
 {id:'m7',cat:'dml',kind:'dml',setup:VJ5,check:['videojuegos'],title:'Agotados por letra',
  text:`<p>Pon el stock a <b>0</b> a todos los juegos cuyo título <b>empiece por N o por F</b>.</p>` + VJCOLS,
  hints:['Empezar por F es LIKE \'F%\'.','Dos condiciones con OR: titulo LIKE ... OR titulo LIKE ...'],
  sol:`UPDATE videojuegos
SET stock = 0
WHERE titulo LIKE 'N%' OR titulo LIKE 'F%';`},
 {id:'m8',cat:'dml',kind:'dml',setup:GZ,check:['pedidos'],data:['pedidos','clientes','videojuegos'],title:'Un pedido nuevo',
  text:`<p>Jorge Vidal (DNI <b>'66666666F'</b>) compra <b>1</b> unidad de <b>Battlefield 7</b> (id <b>11</b>) el <b>'2026-12-14'</b>. Inserta el pedido con id <b>11</b>.</p><p class="lbl">Columnas de pedidos: id_pedido, fecha, dni_cliente, id_videojuego, cantidad.</p>`,
  hints:['Las claves ajenas tienen que apuntar a un cliente y a un juego que existan.','INSERT INTO pedidos (id_pedido, fecha, dni_cliente, id_videojuego, cantidad) VALUES (...);'],
  sol:`INSERT INTO pedidos (id_pedido, fecha, dni_cliente, id_videojuego, cantidad)
VALUES (11, '2026-12-14', '66666666F', 11, 1);`},
 {id:'m9',cat:'dml',kind:'dml',setup:REST,check:['categorias','platos'],title:'Borrar con CASCADE',
  text:`<p>En el restaurante, la clave ajena de <code>platos</code> tiene <code>ON DELETE CASCADE</code>. Borra la categoría <b>Entrantes</b> y mira qué les pasa a sus platos.</p>`,
  okNote:'Fíjate: el CASCADE también ha borrado el Gazpacho y las Croquetas. En DBeaver solo pasa si antes ejecutas PRAGMA foreign_keys = ON;',
  hints:['Solo tienes que borrar la categoría; los platos se van solos.'],
  sol:`DELETE FROM categorias
WHERE nombre = 'Entrantes';`},
 {id:'m10',cat:'dml',kind:'dml',setup:BIBLIO,check:['autores','libros'],title:'Borrar con SET NULL',
  text:`<p>En la biblioteca, la clave ajena de <code>libros</code> tiene <code>ON DELETE SET NULL</code>. Borra al autor <b>Gabriel García Márquez</b> y mira qué pasa con sus libros.</p>`,
  okNote:'Sus dos libros siguen en la tabla, pero ahora con id_autor a NULL. En DBeaver, recuerda el PRAGMA foreign_keys = ON;',
  hints:['Borra en la tabla autores; puedes filtrar por id_autor = 1.'],
  sol:`DELETE FROM autores
WHERE id_autor = 1;`},

 {id:'q1',cat:'select',kind:'query',title:'Título y precio',cols:'título y precio',
  text:'<p>Muestra el <b>título</b> y el <b>precio</b> de todos los videojuegos.</p>',
  hints:['SELECT columna1, columna2 FROM tabla;'],
  sol:'SELECT titulo, precio\nFROM videojuegos;'},
 {id:'q2',cat:'select',kind:'query',title:'Los de más de 60 €',cols:'título y precio',
  text:'<p>Muestra el título y el precio de los videojuegos que cuestan <b>más de 60</b> euros.</p>',
  hints:['La condición va en el WHERE: precio > 60.'],
  sol:'SELECT titulo, precio\nFROM videojuegos\nWHERE precio > 60;'},
 {id:'q3',cat:'select',kind:'query',title:'Acción con stock',cols:'título',
  text:'<p>Muestra el título de los juegos de género <b>\'Acción\'</b> (con tilde) que tienen <b>stock mayor que 0</b>.</p>',
  hints:['Dos condiciones a la vez se unen con AND.','El texto tiene que ser exactamente \'Acción\': sin tilde no encuentra nada.'],
  sol:"SELECT titulo\nFROM videojuegos\nWHERE genero = 'Acción' AND stock > 0;"},
 {id:'q4',cat:'select',kind:'query',title:'Entre 30 y 70 €',cols:'título y precio',
  text:'<p>Muestra el título y el precio de los juegos cuyo precio está <b>entre 30 y 70</b> euros.</p>',
  hints:['BETWEEN 30 AND 70 incluye los dos extremos.'],
  sol:'SELECT titulo, precio\nFROM videojuegos\nWHERE precio BETWEEN 30 AND 70;'},
 {id:'q5',cat:'select',kind:'query',title:'Empiezan por F',cols:'título',
  text:'<p>Muestra el título de los juegos cuyo título <b>empieza por F</b>.</p>',
  hints:['LIKE con el comodín %.','\'%F%\' significa «contiene una F»; para «empieza por F» el % va solo al final.'],
  sol:"SELECT titulo\nFROM videojuegos\nWHERE titulo LIKE 'F%';"},
 {id:'q6',cat:'select',kind:'query',title:'Mario o Zelda',cols:'título',
  text:'<p>Muestra el título de los juegos cuyo título <b>contiene «Mario» o «Zelda»</b>.</p>',
  hints:['Dos LIKE unidos con OR.','Contiene = % delante y detrás: \'%Mario%\'.'],
  sol:"SELECT titulo\nFROM videojuegos\nWHERE titulo LIKE '%Mario%' OR titulo LIKE '%Zelda%';"},
 {id:'q7',cat:'select',kind:'query',title:'Del más caro al más barato',cols:'título y precio',order:[1],orderText:'ordénalos por precio de mayor a menor',
  text:'<p>Muestra el título y el precio de todos los juegos, <b>ordenados por precio de mayor a menor</b>.</p>',
  hints:['ORDER BY precio ...','Mayor a menor es DESC.'],
  sol:'SELECT titulo, precio\nFROM videojuegos\nORDER BY precio DESC;'},
 {id:'q8',cat:'select',kind:'query',title:'Los 2 más caros',cols:'título y precio',order:[1],orderText:'del más caro al más barato',
  text:'<p>Muestra el título y el precio de los <b>2 juegos más caros</b>.</p>',
  hints:['Primero ordenas y luego te quedas con los primeros.','En SQLite es LIMIT 2 (TOP y FETCH FIRST son de otros gestores).'],
  sol:'SELECT titulo, precio\nFROM videojuegos\nORDER BY precio DESC\nLIMIT 2;'},
 {id:'q9',cat:'select',kind:'query',title:'Por género y precio',cols:'título, género y precio',order:[1,2],orderText:'por género de la A a la Z y, dentro de cada género, por precio de mayor a menor',
  text:'<p>Muestra título, género y precio, ordenados <b>por género (A-Z)</b> y, dentro de cada género, <b>por precio de mayor a menor</b>.</p>',
  hints:['ORDER BY admite varias columnas separadas por comas, cada una con su ASC o DESC.'],
  sol:'SELECT titulo, genero, precio\nFROM videojuegos\nORDER BY genero ASC, precio DESC;'},
 {id:'q10',cat:'select',kind:'query',title:'¿Cuántos juegos hay?',cols:'un número',
  text:'<p>¿Cuántos videojuegos hay en total en la tabla?</p>',
  hints:['COUNT(*) cuenta filas.'],
  sol:'SELECT COUNT(*)\nFROM videojuegos;'},
 {id:'q11',cat:'select',kind:'query',title:'Precio medio',cols:'un número',
  text:'<p>¿Cuál es el <b>precio medio</b> de todos los videojuegos?</p>',
  hints:['AVG(columna) calcula la media.','Si quieres dos decimales: ROUND(AVG(precio), 2).'],
  sol:'SELECT ROUND(AVG(precio), 2)\nFROM videojuegos;'},
 {id:'q12',cat:'select',kind:'query',title:'El más caro y el más barato',cols:'dos números: el precio máximo y el mínimo',
  text:'<p>Muestra en <b>una sola consulta</b> el precio más alto y el más bajo.</p>',
  hints:['MAX(...) y MIN(...) pueden ir juntos en el mismo SELECT, separados por coma.'],
  sol:'SELECT MAX(precio), MIN(precio)\nFROM videojuegos;'},
 {id:'q13',cat:'select',kind:'query',title:'Juegos por género',cols:'género y número de juegos',
  text:'<p>¿Cuántos videojuegos hay <b>de cada género</b>?</p>',
  hints:['GROUP BY genero, y en el SELECT el género y un COUNT(*).'],
  sol:'SELECT genero, COUNT(*)\nFROM videojuegos\nGROUP BY genero;'},
 {id:'q14',cat:'select',kind:'query',title:'Géneros con más de uno',cols:'género y número de juegos',
  text:'<p>Muestra los géneros que tienen <b>más de 1</b> videojuego, con cuántos tienen.</p>',
  hints:['Para filtrar grupos se usa HAVING, después del GROUP BY.','HAVING COUNT(*) > 1'],
  sol:'SELECT genero, COUNT(*)\nFROM videojuegos\nGROUP BY genero\nHAVING COUNT(*) > 1;'},
 {id:'q15',cat:'select',kind:'query',title:'Stock por género',cols:'género y stock total',order:[1],orderText:'del stock más alto al más bajo',
  text:'<p>Muestra el <b>stock total</b> de cada género, ordenado de mayor a menor stock.</p>',
  hints:['SUM(stock) con GROUP BY genero.','Puedes ordenar por la suma: ORDER BY SUM(stock) DESC.'],
  sol:'SELECT genero, SUM(stock)\nFROM videojuegos\nGROUP BY genero\nORDER BY SUM(stock) DESC;'},

 {id:'j1',cat:'join',kind:'query',title:'Juego y desarrolladora',cols:'título y nombre de la desarrolladora',
  text:'<p>Muestra el título de cada juego y el <b>nombre de su desarrolladora</b>. Solo los juegos que tienen desarrolladora.</p>',
  hints:['INNER JOIN desarrolladoras ON videojuegos.id_desarrolladora = desarrolladoras.id_desarrolladora','Las dos tablas tienen una columna nombre/titulo distinta; si alguna se repite, pon delante el nombre de la tabla.'],
  sol:'SELECT v.titulo, d.nombre\nFROM videojuegos v\nINNER JOIN desarrolladoras d ON v.id_desarrolladora = d.id_desarrolladora;'},
 {id:'j2',cat:'join',kind:'query',title:'Todos, tengan o no desarrolladora',cols:'título y nombre de la desarrolladora',
  text:'<p>Muestra el título de cada juego y el nombre de su desarrolladora. Tienen que salir <b>todos</b> los juegos, aunque no tengan desarrolladora (en ese caso, NULL).</p>',
  hints:['LEFT JOIN se queda con todas las filas de la tabla de la izquierda.'],
  sol:'SELECT v.titulo, d.nombre\nFROM videojuegos v\nLEFT JOIN desarrolladoras d ON v.id_desarrolladora = d.id_desarrolladora;'},
 {id:'j3',cat:'join',kind:'query',title:'Hechos en Japón',cols:'título',
  text:'<p>Muestra el título de los juegos cuya desarrolladora es de <b>\'Japón\'</b>.</p>',
  hints:['Une las dos tablas y filtra con WHERE d.pais = \'Japón\'.'],
  sol:"SELECT v.titulo\nFROM videojuegos v\nJOIN desarrolladoras d ON v.id_desarrolladora = d.id_desarrolladora\nWHERE d.pais = 'Japón';"},
 {id:'j4',cat:'join',kind:'query',title:'Informe de ventas',cols:'nombre del cliente, título, cantidad y total',order:[3],orderText:'del total más alto al más bajo',
  text:'<p>Muestra el <b>nombre del cliente</b>, el <b>título</b> del juego, la <b>cantidad</b> y el <b>total</b> (precio × cantidad) de cada pedido, ordenado por el total de mayor a menor.</p>',
  hints:['Tres tablas: pedidos con clientes (dni) y con videojuegos (id).','El total se calcula en el SELECT: v.precio * p.cantidad.'],
  sol:'SELECT c.nombre, v.titulo, p.cantidad, v.precio * p.cantidad AS total\nFROM pedidos p\nJOIN clientes c ON p.dni_cliente = c.dni\nJOIN videojuegos v ON p.id_videojuego = v.id\nORDER BY total DESC;'},
 {id:'j5',cat:'join',kind:'query',title:'Juegos sin ventas',cols:'título y unidades vendidas',order:[0],orderText:'por título de la A a la Z',nullAsZero:true,
  text:'<p>Muestra <b>todos</b> los juegos, incluso los que nunca se han vendido, con la <b>suma de unidades vendidas</b>. Ordena por título de la A a la Z. Los no vendidos pueden salir con 0 o con NULL.</p>',
  hints:['Si empiezas en videojuegos, necesitas LEFT JOIN pedidos para no perder los no vendidos.','SUM(p.cantidad) con GROUP BY v.id; COALESCE(..., 0) cambia NULL por 0.'],
  sol:'SELECT v.titulo, COALESCE(SUM(p.cantidad), 0) AS vendidos\nFROM videojuegos v\nLEFT JOIN pedidos p ON p.id_videojuego = v.id\nGROUP BY v.id\nORDER BY v.titulo;'},
 {id:'j6',cat:'join',kind:'query',title:'Ranking de desarrolladoras',cols:'nombre de la desarrolladora e ingresos',order:[1],orderText:'de más a menos ingresos',
  text:'<p>Muestra el nombre de cada desarrolladora y sus <b>ingresos</b> (precio × cantidad de todos sus juegos vendidos). Solo las que superen <b>100 €</b>, de mayor a menor.</p>',
  hints:['Tres tablas: desarrolladoras, videojuegos y pedidos.','SUM(v.precio * p.cantidad) con GROUP BY y HAVING ... > 100.'],
  sol:'SELECT d.nombre, SUM(v.precio * p.cantidad) AS ingresos\nFROM desarrolladoras d\nJOIN videojuegos v ON v.id_desarrolladora = d.id_desarrolladora\nJOIN pedidos p ON p.id_videojuego = v.id\nGROUP BY d.id_desarrolladora\nHAVING SUM(v.precio * p.cantidad) > 100\nORDER BY ingresos DESC;'},
 {id:'j7',cat:'join',kind:'query',title:'El cliente VIP',cols:'nombre del cliente y total gastado',
  text:'<p>Muestra el nombre y el total gastado (precio × cantidad de todos sus pedidos) <b>solo del cliente que más ha gastado</b>.</p>',
  hints:['Agrupa por cliente, ordena por el total de mayor a menor…','…y quédate con el primero: LIMIT 1.'],
  sol:'SELECT c.nombre, SUM(v.precio * p.cantidad) AS gastado\nFROM clientes c\nJOIN pedidos p ON p.dni_cliente = c.dni\nJOIN videojuegos v ON p.id_videojuego = v.id\nGROUP BY c.dni\nORDER BY gastado DESC\nLIMIT 1;'},
 {id:'j8',cat:'join',kind:'query',title:'Clientes que no compran',cols:'nombre del cliente',
  text:'<p>Muestra el nombre de los clientes que <b>no han hecho ningún pedido</b>.</p>',
  hints:['LEFT JOIN de clientes con pedidos: los que no tienen pedido salen con NULL en las columnas de pedidos.','WHERE p.id_pedido IS NULL'],
  sol:'SELECT c.nombre\nFROM clientes c\nLEFT JOIN pedidos p ON p.dni_cliente = c.dni\nWHERE p.id_pedido IS NULL;'},
 {id:'j9',cat:'join',kind:'query',title:'Pedidos por cliente',cols:'nombre del cliente y número de pedidos',
  text:'<p>Muestra el nombre de <b>cada cliente</b> y cuántos pedidos ha hecho, <b>incluidos los que tienen 0</b>.</p>',
  hints:['LEFT JOIN para no perder a los que no compran.','Trampa: COUNT(*) cuenta también la fila con NULL y daría 1. Cuenta una columna de pedidos: COUNT(p.id_pedido).'],
  sol:'SELECT c.nombre, COUNT(p.id_pedido)\nFROM clientes c\nLEFT JOIN pedidos p ON p.dni_cliente = c.dni\nGROUP BY c.dni;'},
 {id:'j10',cat:'join',kind:'query',title:'Desarrolladoras sin juegos',cols:'nombre de la desarrolladora',
  text:'<p>Muestra el nombre de las desarrolladoras que <b>no tienen ningún juego</b> en la tienda.</p>',
  hints:['Empieza en desarrolladoras y haz LEFT JOIN con videojuegos.','Las que no tienen juego salen con NULL: WHERE v.id IS NULL.'],
  sol:'SELECT d.nombre\nFROM desarrolladoras d\nLEFT JOIN videojuegos v ON v.id_desarrolladora = d.id_desarrolladora\nWHERE v.id IS NULL;'}
];
EX.push(...EX2);
const CATS = {basico:'Tablas básicas',restric:'Restricciones',fk:'Claves ajenas',alter:'Modificar y borrar',dml:'Insertar y modificar',select:'Consultas',join:'Uniones (JOIN)',mix:'Mezcla'};
const kindOf = ex => ex.kind || 'ddl';
const setupOf = ex => ex.kind === 'query' ? GZ : ex.setup;

/* ---------- result helpers ---------- */
const norm = (v, z) => v === null ? (z ? 0 : null) : typeof v === 'number' ? Math.round(v * 100) / 100 : String(v);
const rowKey = r => JSON.stringify(r);
const msort = rows => rows.map(rowKey).sort();
function sameRows(a, b){ if (a.length !== b.length) return false; const x = msort(a), y = msort(b); return x.every((k, i) => k === y[i]); }
function minus(a, b){ const left = new Map(); for (const r of b){ const k = rowKey(r); left.set(k, (left.get(k) || 0) + 1); } const out = []; for (const r of a){ const k = rowKey(r); if (left.get(k)) left.set(k, left.get(k) - 1); else out.push(r); } return out; }
function perms(n){ const out = []; const rec = (a, rest) => { if (!rest.length){ out.push(a); return; } rest.forEach((x, i) => rec([...a, x], [...rest.slice(0, i), ...rest.slice(i + 1)])); }; rec([], [...Array(n).keys()]); return out; }
const fmtV = v => v === null ? 'NULL' : String(v);
const fmtRow = r => '<code>' + esc(r.map(fmtV).join(' · ')) + '</code>';
function lastResult(db, sql){ let res = null; for (const st of db.iterateStatements(sql)){ const cols = st.getColumnNames(), vals = []; while (st.step()) vals.push(st.get()); if (cols.length) res = {columns:cols, values:vals}; } return res; }
function freshDB(setup){ const db = new SQL.Database(); db.exec('PRAGMA foreign_keys = ON;'); if (setup) db.exec(setup); return db; }
function resultTable(cols, vals){
  if (!cols || !cols.length) return '';
  const cell = v => v === null ? '<td class="nul">NULL</td>' : typeof v === 'number' ? `<td class="n">${esc(Math.round(v * 10000) / 10000)}</td>` : `<td>${esc(v)}</td>`;
  const body = vals.length ? vals.slice(0, 60).map(r => '<tr>' + r.map(cell).join('') + '</tr>').join('') : `<tr><td class="nul" colspan="${cols.length}">Sin filas</td></tr>`;
  return `<div class="dtwrap" tabindex="0" role="group" aria-label="Filas de la tabla"><table class="dt"><thead><tr>${cols.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${body}</tbody></table></div>`;
}
function dataTables(db, names, openAll){
  return names.filter(n => findT(db, n)).map((t, i) => {
    const r = db.exec(`SELECT * FROM "${t}"`);
    const cols = r.length ? r[0].columns : tinfo(db, t).map(c => c.name), vals = r.length ? r[0].values : [];
    return `<details class="tbl"${openAll || i === 0 ? ' open' : ''}><summary><code>${esc(t)}</code>, ${vals.length} fila${vals.length === 1 ? '' : 's'}</summary>${resultTable(cols, vals)}</details>`;
  }).join('') || '<p class="empty">No queda ninguna tabla.</p>';
}

/* ---------- grading: queries ---------- */
function gradeQuery(ex, user){
  const items = [], db = freshDB(GZ);
  let ur;
  try { ur = lastResult(db, user); } catch(e){ return {err:e.message, friendly:friendlyErr(e.message, user), db, items}; }
  if (!ur){ items.push({ok:false, h:'Tu SQL no devuelve ninguna tabla de resultados. ¿Falta el <code>SELECT</code>?'}); return {items, db, ok:false, result:null}; }
  const edb = freshDB(GZ), er = lastResult(edb, ex.sol); edb.close();
  const z = ex.nullAsZero, U = ur.values.map(r => r.map(v => norm(v, z))), E = er.values.map(r => r.map(v => norm(v, z)));
  const nE = er.columns.length, nU = ur.columns.length;
  if (/[‘’“”]/.test(user)) items.push({ok:false, h:'Tienes comillas curvas (‘ ’ o “ ”), típicas de copiar de un PDF: cámbialas por comillas simples rectas.'});
  if (nU !== nE){ items.push({ok:false, h:`Tu consulta devuelve ${nU} columna${nU === 1 ? '' : 's'} y deberían ser ${nE}: ${esc(ex.cols)}.`}); return {items, db, ok:false, result:ur}; }
  let match = null;
  for (const p of (nE <= 5 ? perms(nE) : [[...Array(nE).keys()]])){ const UP = U.map(r => p.map(i => r.at(i))); if (sameRows(UP, E)){ match = {p, UP}; break; } }
  if (!match){
    const extra = minus(U, E), missing = minus(E, U);
    let h = U.length === E.length ? `Salen ${U.length} fila${U.length === 1 ? '' : 's'}, las mismas que en la correcta, pero con valores distintos.` : `Tu consulta devuelve ${U.length} fila${U.length === 1 ? '' : 's'} y la correcta ${E.length}.`;
    if (extra.length) h += ` Por ejemplo, sale ${fmtRow(extra[0])} y no debería.`;
    if (missing.length) h += ` Te falta${missing.length === 1 ? '' : 'n'} ${missing.length} fila${missing.length === 1 ? '' : 's'}.`;
    if (!U.length && /'/.test(user)) h += ' Si filtras por un texto, tiene que coincidir exacto: mayúsculas, tildes y espacios (por ejemplo <code>\'Acción\'</code>, con tilde).';
    items.push({ok:false, h});
  } else {
    const moved = match.p.some((x, i) => x !== i);
    items.push({ok:true, h:(E.length === 1 ? 'Sale la fila correcta' : `Salen las ${E.length} filas correctas`) + (moved ? ' (con las columnas en otro orden, que también vale).' : '.')});
    if (ex.order){
      const key = r => JSON.stringify(ex.order.map(i => r.at(i)));
      const ok = match.UP.every((r, i) => key(r) === key(E.at(i)));
      items.push(ok ? {ok:true, h:'Y en el orden correcto.'} : {ok:false, h:`Las filas son las buenas, pero el orden no: ${esc(ex.orderText)}.`});
    }
  }
  return {items, db, ok: items.every(i => i.ok), result:ur};
}

/* ---------- grading: DML ---------- */
function tableRows(db, t){ const r = db.exec(`SELECT * FROM "${t}"`); return {cols: r.length ? r[0].columns : tinfo(db, t).map(c => c.name), vals: r.length ? r[0].values.map(row => row.map(v => norm(v))) : []}; }
function gradeDML(ex, user){
  const items = [], sc = scenario(ex.setup, user);
  if (sc.err) return {err:sc.err, friendly:friendlyErr(sc.err, user), db:sc.db, items};
  const exp = scenario(ex.setup, ex.sol), base = scenario(ex.setup, '');
  for (const t of ex.check){
    if (!findT(sc.db, t)){ items.push({ok:false, h:`La tabla ${C(t)} ya no existe: aquí solo había que tocar filas, no borrar tablas.`}); continue; }
    const U = tableRows(sc.db, t), E = tableRows(exp.db, t), B = tableRows(base.db, t);
    if (sameRows(U.vals, E.vals)){ items.push({ok:true, h:`La tabla ${C(t)} ha quedado como debía (${E.vals.length} fila${E.vals.length === 1 ? '' : 's'}).`}); continue; }
    const pk = U.cols.at(0), byPk = rows => new Map(rows.map(r => [String(r.at(0)), r]));
    const mU = byPk(U.vals), mE = byPk(E.vals), mB = byPk(B.vals), msgs = [];
    for (const [k, r] of mE) if (!mU.has(k)) msgs.push(`Falta la fila con ${esc(pk)} = ${esc(k)}.`);
    for (const [k] of mU) if (!mE.has(k)) msgs.push(`Sobra la fila con ${esc(pk)} = ${esc(k)}.`);
    for (const [k, r] of mU){ const e = mE.get(k); if (!e) continue; const ci = r.findIndex((v, i) => rowKey([v]) !== rowKey([e.at(i)])); if (ci >= 0) msgs.push(`En la fila con ${esc(pk)} = ${esc(k)}, ${C(U.cols.at(ci))} vale ${C(fmtV(r.at(ci)))} y debería valer ${C(fmtV(e.at(ci)))}.`); }
    const touched = m => [...mB.keys()].filter(k => !m.has(k) || rowKey(m.get(k)) !== rowKey(mB.get(k))).length;
    const tU = touched(mU), tE = touched(mE);
    if (tE > 0 && tU > tE) msgs.unshift(`Has cambiado o borrado ${tU} filas y solo había que tocar ${tE}. ¿Te falta el <code>WHERE</code> o es demasiado amplio?`);
    items.push({ok:false, h:`La tabla ${C(t)} no ha quedado bien. ` + msgs.slice(0, 4).join(' ')});
  }
  exp.db.close(); base.db.close();
  return {items, db:sc.db, ok: items.every(i => i.ok)};
}


/* ---------- SQLite helpers ---------- */
let SQL = null;
const q = (db, sql, params) => { const r = db.exec(sql, params); return r.length ? r[0].values.map(v => Object.fromEntries(r[0].columns.map((c,i) => [c, v[i]]))) : []; };
function scenario(setup, user){
  const db = new SQL.Database();
  db.exec('PRAGMA foreign_keys = ON;');
  if (setup) db.exec(setup);
  try { if (user.trim()) db.exec(user); } catch(e){ return {db, err:e.message}; }
  return {db};
}
const tables = db => q(db, "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'").map(r => r.name);
const findT = (db, n) => tables(db).find(x => x.toLowerCase() === n.toLowerCase());
const tinfo = (db, t) => q(db, `PRAGMA table_info("${t}")`);
const fkl = (db, t) => q(db, `PRAGMA foreign_key_list("${t}")`);
function uniqCols(db, t){
  const s = new Set();
  for (const ix of q(db, `PRAGMA index_list("${t}")`)) if (ix.unique && ix.origin !== 'pk'){ const cols = q(db, `PRAGMA index_info("${ix.name}")`); if (cols.length === 1) s.add(cols[0].name.toLowerCase()); }
  return s;
}
function typeOk(decl, want){
  const d = String(decl||'').toUpperCase();
  if (want === 'INTEGER') return d.includes('INT');
  if (want === 'TEXT') return /CHAR|CLOB|TEXT/.test(d);
  if (want === 'REAL') return /REAL|FLOA|DOUB|DEC|NUMERIC/.test(d);
  if (want === 'DATE') return /DATE|CHAR|TEXT/.test(d);
  return true;
}
const TNAME = {INTEGER:'INTEGER (entero)',TEXT:'TEXT (texto)',REAL:'REAL (decimales)',DATE:'DATE (fecha)'};
function tryRun(db, fn){
  db.exec('SAVEPOINT p');
  try { fn(); return {ok:true}; } catch(e){ return {ok:false, err:e.message}; }
  finally { db.exec('ROLLBACK TO p; RELEASE p'); }
}
function ins(db, t, row, cmap){
  const ks = Object.keys(row);
  db.run(`INSERT INTO "${t}" (${ks.map(k => '"' + (cmap[k]||k) + '"').join(',')}) VALUES (${ks.map(() => '?').join(',')})`, ks.map(k => row[k]));
}

/* ---------- grading ---------- */
function friendlyErr(msg, user){
  const out = [];
  if (/[‘’“”]/.test(user)) out.push('Tienes comillas curvas (‘ ’ o “ ”), típicas de copiar de un PDF. Cámbialas por comillas simples rectas: <code>\'Acción\'</code>.');
  if (/;\s*\)/.test(user)) out.push('Has puesto <code>;)</code> al revés: primero se cierra el paréntesis y después el punto y coma, <code>);</code>.');
  else if (/,\s*\)/.test(user)) out.push('Hay una coma justo antes de un <code>)</code>: la última columna o restricción no lleva coma.');
  let m;
  if (/incomplete input/.test(msg)) out.push('La sentencia está incompleta: ¿falta cerrar un paréntesis o el punto y coma?');
  else if ((m = msg.match(/near "([^"]*)": syntax error/))){
    const w = m[1].toUpperCase();
    if (w === 'AUTO_INCREMENT') out.push('<code>AUTO_INCREMENT</code> es de MySQL. En SQLite, <code>INTEGER PRIMARY KEY</code> ya se numera solo.');
    else if (w === 'MODIFY') out.push('<code>MODIFY</code> no existe en SQLite. Para cambiar un tipo hay que recrear la tabla.');
    else if (w === 'TRUNCATE') out.push('<code>TRUNCATE</code> no existe en SQLite: usa <code>DELETE FROM tabla;</code>.');
    else if (w === ';' && !out.length) out.push('Antes del punto y coma falta algo, normalmente el <code>)</code> que cierra la tabla.');
    else if (!out.length) out.push(`Error de escritura cerca de <code>${esc(m[1])}</code>. Revisa esa parte: una coma, un paréntesis o una palabra mal escrita.`);
  }
  else if ((m = msg.match(/no such table: (\S+)/))) out.push(`La tabla <code>${esc(m[1])}</code> no existe. ¿Está bien escrito el nombre?`);
  else if ((m = msg.match(/table (\S+) already exists/))) out.push(`La tabla <code>${esc(m[1])}</code> ya existe. Si está en «Ya existe», no la vuelvas a crear.`);
  else if ((m = msg.match(/duplicate column name: (\S+)/))) out.push(`Hay dos columnas que se llaman <code>${esc(m[1])}</code>.`);
  else if ((m = msg.match(/no such column: (\S+)/))) out.push(`No existe ninguna columna <code>${esc(m[1])}</code>. ¿Está bien escrito el nombre?`);
  else if (/more than one primary key/.test(msg)) out.push('Has puesto PRIMARY KEY en más de una columna. Si la clave es de dos columnas, se escribe una sola vez al final: <code>PRIMARY KEY (col1, col2)</code>.');
  else if ((m = msg.match(/ambiguous column name: (\S+)/))) out.push(`La columna <code>${esc(m[1])}</code> está en dos tablas y SQLite no sabe cuál quieres: ponle delante el nombre de la tabla (o su alias), por ejemplo <code>v.${esc(m[1])}</code>.`);
  else if (/misuse of aggregate/.test(msg)) out.push('Una función como <code>COUNT</code>, <code>SUM</code> o <code>AVG</code> no puede ir en el <code>WHERE</code>. Para filtrar grupos se usa <code>HAVING</code>, después del <code>GROUP BY</code>.');
  else if (/GROUP BY clause is required before HAVING/i.test(msg)) out.push('<code>HAVING</code> solo funciona después de un <code>GROUP BY</code>.');
  else if (/FOREIGN KEY constraint failed/.test(msg)) out.push('Una clave ajena apunta a una fila que no existe en la otra tabla. Revisa que el cliente y el juego existan.');
  else if ((m = msg.match(/UNIQUE constraint failed: (\S+)/))) out.push(`Ya existe una fila con ese valor en <code>${esc(m[1])}</code>: la clave primaria no se puede repetir.`);
  else if ((m = msg.match(/NOT NULL constraint failed: (\S+)/))) out.push(`La columna <code>${esc(m[1])}</code> es obligatoria y le has dejado NULL.`);
  else if (/NOT NULL column with default value NULL/.test(msg)) out.push('Una columna NOT NULL añadida con ALTER TABLE necesita un DEFAULT.');
  return out;
}
function gradeTable(db, spec, items){
  const t = findT(db, spec.name);
  if (!t){ items.push({ok:false, h:`No encuentro la tabla ${C(spec.name)}. ¿Has escrito bien el nombre?`}); return; }
  items.push({ok:true, h:`La tabla ${C(spec.name)} existe.`});
  const info = tinfo(db, t), byName = Object.fromEntries(info.map(r => [r.name.toLowerCase(), r]));
  const cmap = Object.fromEntries(info.map(r => [r.name.toLowerCase(), r.name]));
  let colsOk = true;
  for (const c of spec.cols){
    const r = byName[c.n];
    if (!r){ colsOk = false; items.push({ok:false, h:`Falta la columna ${C(c.n)}.`}); continue; }
    if (!typeOk(r.type, c.t)) items.push({ok:false, h:`${C(c.n)} debería ser ${TNAME[c.t]} y es ${C(r.type || 'sin tipo')}.`});
    if (/AUTO_?INCREMENT/i.test(r.type)) items.push({ok:false, h:`${C(c.n)} lleva <code>AUTO_INCREMENT</code>, que es de MySQL. En SQLite sobra: <code>INTEGER PRIMARY KEY</code> ya se numera solo.`});
  }
  const extra = info.filter(r => !spec.cols.some(c => c.n === r.name.toLowerCase()));
  for (const r of extra){ colsOk = false; items.push({ok:false, h:`Sobra la columna ${C(r.name)}: el enunciado no la pide.`}); }
  if (colsOk && !items.some(i => !i.ok)) items.push({ok:true, h:`Están todas las columnas, con su tipo: ${spec.cols.map(c => C(c.n)).join(', ')}.`});
  const wantPk = (spec.pk || spec.cols.filter(c => c.pk).map(c => c.n)).slice().sort().join(',');
  const havePk = info.filter(r => r.pk > 0).map(r => r.name.toLowerCase()).sort().join(',');
  items.push(wantPk === havePk ? {ok:true, h:`Clave primaria: ${wantPk.split(',').map(C).join(' + ')}.`}
    : {ok:false, h: havePk ? `La clave primaria debería ser ${wantPk.split(',').map(C).join(' + ')} y es ${havePk.split(',').map(C).join(' + ')}.` : `Falta la clave primaria: ${wantPk.split(',').map(C).join(' + ')}.`});
  if (!colsOk) return;
  const rows = spec.rows.map(r => Object.fromEntries(Object.entries(r)));
  const base = tryRun(db, () => { ins(db, t, rows[0], cmap); ins(db, t, rows[1], cmap); });
  if (!base.ok) items.push({ok:false, h:`Una fila que cumple el enunciado no entra en la tabla, así que alguna restricción sobra o está mal (SQLite dice: <code>${esc(base.err)}</code>).`});
  const uq = uniqCols(db, t);
  for (const c of spec.cols){
    const intPk = c.pk && c.t === 'INTEGER' && !spec.pk;
    if (c.nn && !intPk){
      let ok;
      if (base.ok) ok = !tryRun(db, () => ins(db, t, {...rows[0], [c.n]: null}, cmap)).ok;
      else ok = byName[c.n].notnull === 1;
      items.push({ok, h: ok ? `${C(c.n)} es obligatoria (NOT NULL).` : `${C(c.n)} debería ser obligatoria: le falta <code>NOT NULL</code>.`});
    } else if (!c.pk && !c.nn && byName[c.n].notnull === 1){
      items.push({ok:false, h:`${C(c.n)} tiene <code>NOT NULL</code>, pero el enunciado no dice que sea obligatoria.`});
    }
    if (c.uq){
      let ok;
      if (base.ok) ok = !tryRun(db, () => { ins(db, t, rows[0], cmap); ins(db, t, {...rows[1], [c.n]: rows[0][c.n]}, cmap); }).ok;
      else ok = uq.has(c.n);
      items.push({ok, h: ok ? `${C(c.n)} no se puede repetir (UNIQUE).` : `${C(c.n)} no se debería poder repetir: le falta <code>UNIQUE</code>.`});
    }
    if ('def' in c){
      let ok;
      if (base.ok){
        let got;
        const r = tryRun(db, () => { const row = {...rows[0]}; delete row[c.n]; ins(db, t, row, cmap); got = q(db, `SELECT "${cmap[c.n]}" AS v FROM "${t}" WHERE rowid = last_insert_rowid()`)[0]?.v; throw new Error('done'); });
        ok = got !== null && got !== undefined && (String(got) === String(c.def) || typeof c.def === 'number' && Number(got) === c.def);
      } else ok = byName[c.n].dflt_value !== null && String(byName[c.n].dflt_value).replace(/^'|'$/g,'') === String(c.def);
      items.push({ok, h: ok ? `${C(c.n)} vale ${C(typeof c.def === 'string' ? "'" + c.def + "'" : c.def)} por defecto.` : `${C(c.n)} debería valer ${C(typeof c.def === 'string' ? "'" + c.def + "'" : c.def)} por defecto: revisa el <code>DEFAULT</code>.`});
    }
    if (c.chk){
      if (!base.ok) continue;
      const leaks = c.chk.filter(bad => tryRun(db, () => ins(db, t, {...rows[0], [c.n]: bad}, cmap)).ok);
      items.push(leaks.length ? {ok:false, h:`${C(c.n)} acepta valores que el enunciado no permite (por ejemplo ${C(typeof leaks[0] === 'string' ? "'" + leaks[0] + "'" : leaks[0])}): revisa el <code>CHECK</code>.`}
        : {ok:true, h:`El <code>CHECK</code> de ${C(c.n)} rechaza los valores que no valen.`});
    }
  }
  if (spec.fks){
    const list = fkl(db, t);
    for (const f of spec.fks){
      const r = list.find(x => x.from.toLowerCase() === f.col);
      if (!r){ items.push({ok:false, h:`${C(f.col)} debería ser clave ajena hacia ${C(f.ref + '(' + f.rc + ')')}: falta la <code>FOREIGN KEY … REFERENCES</code>.`}); continue; }
      const refOk = r.table.toLowerCase() === f.ref && (r.to === null || r.to.toLowerCase() === f.rc);
      items.push(refOk ? {ok:true, h:`${C(f.col)} apunta a ${C(f.ref + '(' + f.rc + ')')}.`} : {ok:false, h:`${C(f.col)} apunta a ${C(r.table + '(' + (r.to || '…') + ')')}, pero debería apuntar a ${C(f.ref + '(' + f.rc + ')')}.`});
      if (f.del){
        const okDel = r.on_delete === f.del || f.del === 'RESTRICT' && r.on_delete === 'NO ACTION';
        items.push(okDel ? {ok:true, h: r.on_delete === f.del ? `<code>ON DELETE ${f.del}</code> en ${C(f.col)}.` : `Sin ON DELETE ya no deja borrar (es <code>NO ACTION</code>). Vale, aunque con <code>ON DELETE RESTRICT</code> queda más claro.`}
          : {ok:false, h:`Al borrar en ${C(f.ref)}, ${C(f.col)} debería hacer <code>ON DELETE ${f.del}</code> y hace <code>${r.on_delete}</code>.`});
      }
      if (f.upd) items.push(r.on_update === f.upd ? {ok:true, h:`<code>ON UPDATE ${f.upd}</code> en ${C(f.col)}.`}
        : {ok:false, h:`Al cambiar el id en ${C(f.ref)}, ${C(f.col)} debería hacer <code>ON UPDATE ${f.upd}</code> y hace <code>${r.on_update}</code>.`});
    }
    const extraFk = list.filter(x => !spec.fks.some(f => f.col === x.from.toLowerCase()));
    for (const x of extraFk) items.push({ok:false, h:`${C(x.from)} es clave ajena, pero el enunciado no lo pide.`});
  }
}
function gradeAlter(db, a, items){
  const count = t => q(db, `SELECT COUNT(*) AS n FROM "${t}"`)[0].n;
  if (a.kind === 'add'){
    const t = findT(db, a.table);
    if (!t){ items.push({ok:false, h:`La tabla ${C(a.table)} ya no existe: aquí no hay que borrarla, solo añadirle una columna.`}); return; }
    const r = tinfo(db, t).find(x => x.name.toLowerCase() === a.col);
    if (!r){ items.push({ok:false, h:`No encuentro la columna ${C(a.col)} en ${C(a.table)}.`}); return; }
    items.push({ok:true, h:`${C(a.table)} tiene la columna ${C(a.col)}.`});
    items.push(typeOk(r.type, a.t) ? {ok:true, h:`${C(a.col)} es ${TNAME[a.t]}.`} : {ok:false, h:`${C(a.col)} debería ser ${TNAME[a.t]} y es ${C(r.type || 'sin tipo')}.`});
    if ('def' in a){ const v = q(db, `SELECT "${r.name}" AS v FROM "${t}" LIMIT 1`)[0]?.v; const ok = Number(v) === Number(a.def) && v !== null; items.push(ok ? {ok:true, h:`${C(a.col)} vale ${C(a.def)} por defecto (las filas que ya había lo toman solas).`} : {ok:false, h:`${C(a.col)} debería valer ${C(a.def)} por defecto: falta <code>DEFAULT ${a.def}</code>.`}); }
    items.push(count(t) === a.rows ? {ok:true, h:'Los datos que ya había siguen ahí.'} : {ok:false, h:'Se han perdido datos: con ALTER TABLE no hace falta borrar ni recrear la tabla.'});
  }
  if (a.kind === 'renameTable'){
    const to = findT(db, a.to), from = findT(db, a.from);
    items.push(to ? {ok:true, h:`Existe la tabla ${C(a.to)}.`} : {ok:false, h:`No encuentro la tabla ${C(a.to)}.`});
    if (from) items.push({ok:false, h:`La tabla ${C(a.from)} sigue existiendo: hay que renombrarla, no crear otra.`});
    if (to) items.push(count(to) === a.rows ? {ok:true, h:'Los platos que había siguen ahí.'} : {ok:false, h:'Se han perdido los datos: renombrar no necesita crear la tabla de nuevo.'});
  }
  if (a.kind === 'renameCol'){
    const t = findT(db, a.table);
    if (!t){ items.push({ok:false, h:`La tabla ${C(a.table)} ya no existe.`}); return; }
    const cols = tinfo(db, t).map(r => r.name.toLowerCase());
    items.push(cols.includes(a.to) ? {ok:true, h:`Existe la columna ${C(a.to)}.`} : {ok:false, h:`No encuentro la columna ${C(a.to)}.`});
    items.push(!cols.includes(a.from) ? {ok:true, h:`Ya no está ${C(a.from)}.`} : {ok:false, h:`Sigue estando la columna ${C(a.from)}: hay que renombrarla, no añadir otra.`});
    items.push(count(t) === a.rows ? {ok:true, h:'Los datos siguen ahí.'} : {ok:false, h:'Se han perdido datos.'});
  }
  if (a.kind === 'dropCol'){
    const t = findT(db, a.table);
    if (!t){ items.push({ok:false, h:`La tabla ${C(a.table)} ya no existe: solo había que quitarle una columna.`}); return; }
    const cols = tinfo(db, t).map(r => r.name.toLowerCase());
    items.push(!cols.includes(a.col) ? {ok:true, h:`La columna ${C(a.col)} ya no está.`} : {ok:false, h:`La columna ${C(a.col)} sigue ahí.`});
    const lost = a.keep.filter(k => !cols.includes(k));
    items.push(!lost.length ? {ok:true, h:`Siguen ${a.keep.map(C).join(' y ')}.`} : {ok:false, h:`Se ha perdido ${lost.map(C).join(', ')}.`});
    items.push(count(t) === a.rows ? {ok:true, h:'Los datos siguen ahí.'} : {ok:false, h:'Se han perdido filas.'});
  }
  if (a.kind === 'dropTable') items.push(!findT(db, a.table) ? {ok:true, h:`La tabla ${C(a.table)} ya no existe.`} : {ok:false, h:`La tabla ${C(a.table)} sigue existiendo.`});
}
function grade(ex, user){
  if (ex.kind === 'query') return gradeQuery(ex, user);
  if (ex.kind === 'dml') return gradeDML(ex, user);
  const items = []; const sc = scenario(ex.setup, user);
  if (sc.err) return {err:sc.err, friendly:friendlyErr(sc.err, user), db:sc.db, items};
  if (ex.tables) for (const t of ex.tables) gradeTable(sc.db, t, items);
  if (ex.alter) gradeAlter(sc.db, ex.alter, items);
  if (ex.alter && ex.alter.kind === 'dropTable'){
    const twice = scenario('', user);
    twice.db.close();
    items.push(twice.err ? {ok:false, h:'Si la tabla ya no existe, tu comando da error. Falta algo para que solo borre «si existe».'} : {ok:true, h:'Si la tabla no existiera, tu comando no daría error.'});
  }
  if (ex.again){
    const twice = scenario(ex.sol, user);
    twice.db.close();
    items.push(twice.err ? {ok:false, h:'Si la tabla ya existe, tu comando da error. Falta algo para que solo la cree «si no existe».'} : {ok:true, h:'Si la tabla ya existiera, tu comando no daría error.'});
  }
  return {items, db:sc.db, ok: items.length > 0 && items.every(i => i.ok)};
}

/* ---------- schema cards (the picture) ---------- */
function cards(db, names){
  const list = names.map(n => findT(db, n)).filter(Boolean);
  if (!list.length) return '<p class="empty">No hay tablas que enseñar.</p>';
  return list.map(t => {
    const info = tinfo(db, t), fks = fkl(db, t), uq = uniqCols(db, t);
    const rows = info.map(r => {
      const ch = [];
      if (r.pk) ch.push('<span class="chip pk">PK</span>');
      if (r.notnull) ch.push('<span class="chip nn">NOT NULL</span>');
      if (uq.has(r.name.toLowerCase())) ch.push('<span class="chip">UNIQUE</span>');
      if (r.dflt_value !== null) ch.push(`<span class="chip">DEFAULT ${esc(r.dflt_value)}</span>`);
      for (const f of fks.filter(f => f.from === r.name)) ch.push(`<span class="chip fk">FK → ${esc(f.table)}(${esc(f.to || '…')})</span>` + (f.on_delete !== 'NO ACTION' ? `<span class="chip fk">ON DELETE ${esc(f.on_delete)}</span>` : '') + (f.on_update !== 'NO ACTION' ? `<span class="chip fk">ON UPDATE ${esc(f.on_update)}</span>` : ''));
      return `<tr><td>${esc(r.name)}</td><td>${esc(r.type || '—')}</td><td>${ch.join('') || '<span class="empty">—</span>'}</td></tr>`;
    }).join('');
    return `<div class="card"><h3>${esc(t)}</h3><table>${rows}</table></div>`;
  }).join('');
}
const showNames = ex => ex.show || (ex.tables || []).map(t => t.name);

/* ---------- state + UI ---------- */
let cat = store.get('sqlgen.cat','basico'); if (!CATS[cat]) cat = 'basico';
let cur = null, last = null, hintStep = 0, t0 = Date.now(), running = true, done = false;
let solved = Number(store.get('sqlgen.solved','0')) || 0;
$('#solved').textContent = solved;

function setCat(c){ cat = c; store.set('sqlgen.cat', c); document.querySelectorAll('#cats .pill').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.cat === c))); newEx(); }
function newEx(){
  const pool = EX.filter(e => cat === 'mix' || e.cat === cat);
  let e; do { e = pick(pool); } while (pool.length > 1 && last && e.id === last);
  cur = e; last = e.id; hintStep = 0; t0 = Date.now(); running = true; done = false;
  $('#plbl').textContent = CATS[e.cat];
  $('#ttl').textContent = e.title;
  $('#txt').innerHTML = e.text;
  const k = kindOf(e);
  $('#exists').hidden = !(e.setup || k === 'query');
  $('#exlbl').textContent = k === 'ddl' ? 'Ya existe en la base de datos (no lo vuelvas a crear):' : 'Base de datos con la que trabajas (abre cada tabla para ver sus filas):';
  $('#setup').hidden = k !== 'ddl'; $('#setup').textContent = k === 'ddl' ? (e.setup || '') : '';
  $('#sql').placeholder = k === 'query' ? 'SELECT ...' : k === 'dml' ? 'INSERT / UPDATE / DELETE ...' : 'CREATE TABLE ...';
  renderSetup();
  $('#sql').value = store.get('sqlgen.draft.' + e.id, '');
  $('#fb').className = 'fb'; $('#fb').innerHTML = '';
  $('#res').hidden = true; $('#sol').hidden = true; $('#time').textContent = '0:00';
}
function renderSetup(){
  const dp = $('#datapanel'), k = kindOf(cur);
  if (k === 'ddl'){ dp.innerHTML = ''; return; }
  if (!SQL){ dp.innerHTML = '<p class="empty">Cargando los datos…</p>'; return; }
  const db = freshDB(setupOf(cur)); dp.innerHTML = dataTables(db, cur.data || (k === 'query' ? GZT : cur.check), false); db.close();
}
function feedback(cls, title, body){ $('#fb').className = 'fb ' + cls; $('#fb').innerHTML = `<p>${title}</p>` + (body || ''); }
const list = items => '<ul class="checks">' + items.map(i => `<li class="${i.ok ? 'y' : 'n'}"><i aria-hidden="true">${i.ok ? '✓' : '✗'}</i><span>${i.h}</span></li>`).join('') + '</ul>';
function check(){
  if (!SQL) return;
  const user = $('#sql').value;
  if (!user.trim()){ feedback('warn', 'Escribe tu SQL en el editor.'); return; }
  const r = grade(cur, user);
  if (r.err){
    feedback('warn', 'SQLite no ha podido ejecutar tu SQL.', (r.friendly.length ? '<ul>' + r.friendly.map(f => `<li>${f}</li>`).join('') + '</ul>' : '') + `<p class="raw">Mensaje de SQLite: <code>${esc(r.err)}</code></p>`);
  } else if (r.ok){
    if (!done){ done = true; running = false; solved++; store.set('sqlgen.solved', String(solved)); $('#solved').textContent = solved; }
    store.set('sqlgen.draft.' + cur.id, '');
    feedback('good', '¡Correcto! En ' + mmss(Date.now() - t0) + '.', list(r.items) + (cur.okNote ? `<p class="raw">${esc(cur.okNote)}</p>` : ''));
  } else {
    const bad = r.items.filter(i => !i.ok).length;
    feedback('warn', `Casi: ${bad === 1 ? 'falla 1 cosa' : 'fallan ' + bad + ' cosas'}.`, list(r.items));
  }
  const k = kindOf(cur), mine = $('#mine');
  if (k === 'query'){ $('#resh').textContent = 'Lo que devuelve tu consulta'; mine.style.display = 'block'; mine.innerHTML = r.result ? resultTable(r.result.columns, r.result.values) : ''; $('#res').hidden = !r.result; }
  else if (k === 'dml'){ $('#resh').textContent = 'Así han quedado las tablas'; mine.style.display = 'block'; mine.innerHTML = dataTables(r.db, cur.check, true); $('#res').hidden = false; }
  else {
    $('#resh').textContent = 'Así ha quedado tu base de datos'; mine.style.display = '';
    mine.innerHTML = cards(r.db, showNames(cur).concat(cur.alter && cur.alter.kind === 'renameTable' ? [cur.alter.from] : []));
    $('#res').hidden = cur.alter && cur.alter.kind === 'dropTable';
  }
  r.db.close();
}
function hint(){
  const h = cur.hints[Math.min(hintStep, cur.hints.length - 1)]; hintStep++;
  feedback('', 'Pista ' + Math.min(hintStep, cur.hints.length) + ' de ' + cur.hints.length, `<ul><li>${esc(h)}</li></ul>`);
}
function showSol(){
  running = false;
  $('#solsql').textContent = cur.sol;
  $('#solnotes').innerHTML = (cur.notes || []).map(n => `<li>${esc(n)}</li>`).join('');
  const k = kindOf(cur), sc$ = $('#solcards');
  if (k === 'query'){ const db = freshDB(GZ), rr = lastResult(db, cur.sol); db.close(); sc$.style.display = 'block'; sc$.innerHTML = resultTable(rr.columns, rr.values); }
  else if (k === 'dml'){ const sc = scenario(cur.setup, cur.sol); sc$.style.display = 'block'; sc$.innerHTML = dataTables(sc.db, cur.check, true); sc.db.close(); }
  else {
    const sc = scenario(cur.setup, cur.sol); sc$.style.display = '';
    sc$.innerHTML = cur.alter && cur.alter.kind === 'dropTable' ? '<p class="empty">La tabla ya no existe, así que no hay nada que enseñar.</p>' : cards(sc.db, showNames(cur));
    sc.db.close();
  }
  $('#sol').hidden = false;
  if (!done){ done = true; feedback('', 'Aquí tienes la solución. Este no cuenta como resuelto: prueba con otro.'); }
}

/* ---------- wiring ---------- */
document.querySelectorAll('#cats .pill').forEach(b => b.onclick = () => setCat(b.dataset.cat));
$('#check').onclick = check;
$('#hint').onclick = hint;
$('#show').onclick = showSol;
$('#new').onclick = newEx;
const ta = $('#sql');
let salir = false; // con Esc y después Tab se sale del editor sin ratón
ta.addEventListener('focus', () => { salir = false; });
ta.addEventListener('keydown', e => {
  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)){ e.preventDefault(); check(); }
  if (e.key === 'Escape') salir = true;
  else if (e.key === 'Tab' && !e.shiftKey && !salir){ e.preventDefault(); const s = ta.selectionStart, en = ta.selectionEnd; ta.value = ta.value.slice(0, s) + '  ' + ta.value.slice(en); ta.selectionStart = ta.selectionEnd = s + 2; }
});
ta.addEventListener('input', () => store.set('sqlgen.draft.' + cur.id, ta.value));
setInterval(() => { if (running) $('#time').textContent = mmss(Date.now() - t0); }, 1000);
setCat(cat);
// SQLite pesa bastante, así que se pide cuando la página ya se ve
const fallo = () => { $('#check').textContent = 'No se ha podido cargar SQLite'; };
const sqlite = document.createElement('script');
sqlite.src = $('[data-sqlite]').dataset.sqlite;
sqlite.onerror = fallo;
sqlite.onload = () => window.initSqlJs().then(S => { SQL = S; $('#check').disabled = false; $('#check').textContent = 'Comprobar'; renderSetup(); })
  .catch(fallo);
document.head.append(sqlite);
