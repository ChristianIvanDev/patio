import type { Casilla } from './plataformas';

/** El editor de obbys: una cuadrícula de casillas que se pinta, se comparte y se exporta a Roblox. */

export const ANCHO = 24;
export const ALTO = 11;

export const VACIO: string[] = [...Array.from({ length: ALTO - 2 }, (_, y) => (y === ALTO - 3 ? '.S' + '.'.repeat(ANCHO - 4) + 'M.' : '.'.repeat(ANCHO))), '#'.repeat(ANCHO), '#'.repeat(ANCHO)];

export const EJEMPLO: string[] = [
  '........................',
  '........................',
  '..................o.....',
  '.................###..M.',
  '............o.........##',
  '...........###..........',
  '......o.................',
  '.S...###.......T........',
  '####.......#####........',
  '####^^^^^^^#####^^^^^^^^',
  '########################',
];

export function pintar(filas: string[], x: number, y: number, c: Casilla): string[] {
  if (filas[y]?.[x] === undefined || filas[y][x] === c) return filas;
  return filas.map((fila, fy) => {
    // Solo puede haber un inicio: si pintas uno nuevo, el viejo se borra.
    let f = c === 'S' ? fila.replaceAll('S', '.') : fila;
    if (fy === y) f = f.slice(0, x) + c + f.slice(x + 1);
    return f;
  });
}

export function problemas(filas: string[]): string[] {
  const todo = filas.join('');
  const r: string[] = [];
  if (!todo.includes('S')) r.push('Falta el inicio: pon la casilla de salida.');
  if (!todo.includes('M')) r.push('Falta la meta: pon al menos una bandera.');
  return r;
}

const VALIDAS = new Set(['.', '#', '^', 'M', 'o', 'T', 'S']);

/** Comprime el nivel para un enlace: cada casilla seguida de cuántas veces se repite. */
export function codificar(filas: string[]): string {
  const todo = filas.join('');
  let r = '';
  for (let i = 0; i < todo.length; ) {
    let j = i;
    while (todo[j] === todo[i]) j++;
    r += todo[i] + (j - i > 1 ? j - i : '');
    i = j;
  }
  return r;
}

export function decodificar(texto: string): string[] | null {
  let todo = '';
  const partes = texto.match(/[^0-9][0-9]*/g) ?? [];
  for (const p of partes) {
    if (!VALIDAS.has(p[0])) return null;
    const n = p.length > 1 ? Number(p.slice(1)) : 1;
    if (n > ANCHO * ALTO) return null;
    todo += p[0].repeat(n);
  }
  if (todo.length !== ANCHO * ALTO) return null;
  return Array.from({ length: ALTO }, (_, y) => todo.slice(y * ANCHO, (y + 1) * ANCHO));
}

/**
 * Un Script de Roblox que construye el mismo nivel. El mapa va adentro como texto, igual que en
 * Patio, y un ciclo lo recorre creando las piezas.
 */
export function aLuau(filas: string[]): string {
  const mapa = filas.map((f) => `\t"${f}",`).join('\n');
  return `-- Obby hecho en Patio.
-- Pega esto en un Script dentro de ServerScriptService y dale Play.

local MAPA = {
${mapa}
}

local TAM = 4 -- cada casilla mide 4 studs
local FONDO = 12 -- qué tan ancho es el camino

local Players = game:GetService("Players")

local carpeta = Instance.new("Folder")
carpeta.Name = "MiObby"
carpeta.Parent = workspace

local function crear(nombre, x, y, ancho, alto, color)
	local pieza = Instance.new("Part")
	pieza.Name = nombre
	pieza.Anchored = true
	pieza.Size = Vector3.new(ancho * TAM, alto, FONDO)
	pieza.Position = Vector3.new((x + ancho / 2) * TAM, (#MAPA - 1 - y) * TAM + alto / 2, 0)
	pieza.Color = color
	pieza.Material = Enum.Material.SmoothPlastic
	pieza.Parent = carpeta
	return pieza
end

local function humanoideDe(golpe)
	local modelo = golpe:FindFirstAncestorOfClass("Model")
	return modelo and modelo:FindFirstChildOfClass("Humanoid")
end

local function matar(golpe)
	local humanoide = humanoideDe(golpe)
	if humanoide then
		humanoide.Health = 0
	end
end

-- Un marcador con las monedas y las metas de cada jugador
Players.PlayerAdded:Connect(function(jugador)
	local stats = Instance.new("Folder")
	stats.Name = "leaderstats"
	stats.Parent = jugador
	for _, nombre in { "Monedas", "Metas" } do
		local valor = Instance.new("IntValue")
		valor.Name = nombre
		valor.Parent = stats
	end
end)

local function sumar(golpe, nombre)
	local humanoide = humanoideDe(golpe)
	local jugador = humanoide and Players:GetPlayerFromCharacter(humanoide.Parent)
	local stats = jugador and jugador:FindFirstChild("leaderstats")
	if stats then
		stats[nombre].Value += 1
		return true
	end
	return false
end

for fila = 1, #MAPA do
	local linea = MAPA[fila]
	local y = fila - 1
	local columna = 1
	while columna <= #linea do
		local c = string.sub(linea, columna, columna)
		local x = columna - 1

		if c == "#" then
			-- Los bloques seguidos se juntan en una sola pieza
			local fin = columna
			while string.sub(linea, fin + 1, fin + 1) == "#" do
				fin += 1
			end
			crear("Bloque", x, y, fin - columna + 1, TAM, Color3.fromRGB(109, 40, 217))
			columna = fin
		elseif c == "^" then
			local pincho = crear("Pincho", x, y, 1, 1, Color3.fromRGB(220, 38, 38))
			pincho.Material = Enum.Material.Neon
			pincho.Touched:Connect(matar)
		elseif c == "T" then
			local trampolin = crear("Trampolin", x, y, 1, TAM, Color3.fromRGB(236, 72, 153))
			trampolin.Touched:Connect(function(golpe)
				local humanoide = humanoideDe(golpe)
				local raiz = humanoide and humanoide.Parent:FindFirstChild("HumanoidRootPart")
				if raiz then
					raiz.AssemblyLinearVelocity = Vector3.new(raiz.AssemblyLinearVelocity.X, 110, 0)
				end
			end)
		elseif c == "o" then
			local moneda = crear("Moneda", x, y, 1, TAM, Color3.fromRGB(245, 158, 11))
			moneda.Shape = Enum.PartType.Ball
			moneda.Size = Vector3.new(2, 2, 2)
			moneda.Material = Enum.Material.Neon
			moneda.CanCollide = false
			moneda.Touched:Connect(function(golpe)
				if moneda.Parent and sumar(golpe, "Monedas") then
					moneda:Destroy()
				end
			end)
		elseif c == "M" then
			local meta = crear("Meta", x, y, 1, TAM, Color3.fromRGB(22, 163, 74))
			meta.Material = Enum.Material.Neon
			meta.Transparency = 0.4
			meta.CanCollide = false
			local yaLlegaron = {}
			meta.Touched:Connect(function(golpe)
				local modelo = golpe:FindFirstAncestorOfClass("Model")
				if modelo and not yaLlegaron[modelo] and sumar(golpe, "Metas") then
					yaLlegaron[modelo] = true
				end
			end)
		elseif c == "S" then
			local salida = Instance.new("SpawnLocation")
			salida.Anchored = true
			salida.Neutral = true
			salida.Duration = 0
			salida.Size = Vector3.new(TAM, 1, FONDO)
			salida.Position = Vector3.new((x + 0.5) * TAM, (#MAPA - 1 - y) * TAM + 0.5, 0)
			salida.Parent = carpeta
		end

		columna += 1
	end
end

-- Abajo de todo, un piso invisible: si te caes, vuelves a empezar
local vacio = crear("Vacio", 0, #MAPA + 5, #MAPA[1], 1, Color3.new(0, 0, 0))
vacio.Size = Vector3.new(#MAPA[1] * TAM + 200, 1, 200)
vacio.Transparency = 1
vacio.Touched:Connect(matar)
`;
}
