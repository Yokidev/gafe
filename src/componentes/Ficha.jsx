// Botón con forma de ficha de casino. El pie es el rótulo que lleva debajo; tipo, su color y tamaño (fichas.css)
export function Ficha({tipo, pie, children, ...boton}) {
  return (
    <button className={`ficha ${tipo}`} {...boton}>
      <span className="disco">{children}</span>
      {pie && <span className="pie">{pie}</span>}
    </button>
  );
}
