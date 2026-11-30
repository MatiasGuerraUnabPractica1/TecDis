// =========================================================
// Centro Logístico Robotizado · Colonia Marciana 2.0
// Interacciones del sitio
// =========================================================

document.addEventListener("DOMContentLoaded", () => {
  const reducirMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- Menú en teléfonos ----------
  const menuBoton = document.getElementById("menuBoton");
  const menu = document.getElementById("menu");

  menuBoton.addEventListener("click", () => {
    const abierto = menu.classList.toggle("abierto");
    menuBoton.setAttribute("aria-expanded", abierto);
    menuBoton.setAttribute("aria-label", abierto ? "Cerrar menú" : "Abrir menú");
  });

  menu.querySelectorAll("a").forEach((enlace) => {
    enlace.addEventListener("click", () => {
      menu.classList.remove("abierto");
      menuBoton.setAttribute("aria-expanded", "false");
      menuBoton.setAttribute("aria-label", "Abrir menú");
    });
  });

  // ---------- Sombra del encabezado al hacer scroll ----------
  const encabezado = document.getElementById("encabezado");
  const actualizarEncabezado = () => {
    encabezado.classList.toggle("encabezado--sombra", window.scrollY > 10);
  };
  window.addEventListener("scroll", actualizarEncabezado, { passive: true });
  actualizarEncabezado();

  // ---------- Resaltar la sección visible en el menú ----------
  const enlacesMenu = [...menu.querySelectorAll("a")];
  const seccionesMenu = enlacesMenu
    .map((enlace) => document.querySelector(enlace.getAttribute("href")))
    .filter(Boolean);

  const observadorMenu = new IntersectionObserver(
    (entradas) => {
      entradas.forEach((entrada) => {
        if (entrada.isIntersecting) {
          enlacesMenu.forEach((enlace) =>
            enlace.classList.toggle("activo", enlace.getAttribute("href") === "#" + entrada.target.id)
          );
        }
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  seccionesMenu.forEach((seccion) => observadorMenu.observe(seccion));

  // ---------- Aparición de elementos al hacer scroll ----------
  const observadorRevelar = new IntersectionObserver(
    (entradas, observador) => {
      entradas.forEach((entrada) => {
        if (entrada.isIntersecting) {
          entrada.target.classList.add("visible");
          observador.unobserve(entrada.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  document.querySelectorAll(".revelar").forEach((el) => observadorRevelar.observe(el));

  // ---------- Barras de progreso del estado de la misión ----------
  const barras = document.querySelector(".barras");
  const llenarBarras = () => {
    barras.querySelectorAll("li").forEach((fila) => {
      fila.querySelector("i").style.width = fila.dataset.valor + "%";
    });
  };
  new IntersectionObserver(
    (entradas, observador) => {
      if (entradas[0].isIntersecting) {
        llenarBarras();
        observador.disconnect();
      }
    },
    { threshold: 0.3 }
  ).observe(barras);

  // ---------- Contadores de la sección de impacto ----------
  const contadores = document.querySelectorAll("[data-contador]");
  const animarContador = (el) => {
    const final = Number(el.dataset.contador);
    if (reducirMovimiento) {
      el.textContent = final;
      return;
    }
    const duracion = 900;
    const inicio = performance.now();
    const paso = (ahora) => {
      const avance = Math.min((ahora - inicio) / duracion, 1);
      el.textContent = Math.round(final * avance);
      if (avance < 1) requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  };
  const observadorContadores = new IntersectionObserver(
    (entradas, observador) => {
      entradas.forEach((entrada) => {
        if (entrada.isIntersecting) {
          animarContador(entrada.target);
          observador.unobserve(entrada.target);
        }
      });
    },
    { threshold: 0.6 }
  );
  contadores.forEach((el) => observadorContadores.observe(el));

  // ---------- Animación de los 7 pasos de la rutina ----------
  const pasos = document.querySelectorAll("#pasos li");
  if (pasos.length && !reducirMovimiento) {
    let actual = 0;
    setInterval(() => {
      pasos.forEach((paso, i) => paso.classList.toggle("activo", i === actual));
      actual = (actual + 1) % pasos.length;
    }, 1100);
  }

  // ---------- Visor de imágenes (clic para ampliar) ----------
  const visor = document.getElementById("visor");
  const visorImagen = document.getElementById("visorImagen");
  const visorTexto = document.getElementById("visorTexto");
  const visorCerrar = document.getElementById("visorCerrar");
  let ultimoFoco = null;

  const abrirVisor = (img) => {
    ultimoFoco = img;
    visorImagen.src = img.src;
    visorImagen.alt = img.alt;
    visorTexto.textContent = img.alt;
    visor.hidden = false;
    document.body.style.overflow = "hidden";
    visorCerrar.focus();
  };

  const cerrarVisor = () => {
    visor.hidden = true;
    document.body.style.overflow = "";
    if (ultimoFoco) ultimoFoco.focus();
  };

  document.querySelectorAll("img.ampliable").forEach((img) => {
    img.tabIndex = 0;
    img.addEventListener("click", () => abrirVisor(img));
    img.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        abrirVisor(img);
      }
    });
  });

  visorCerrar.addEventListener("click", cerrarVisor);
  visor.addEventListener("click", (e) => {
    if (e.target === visor) cerrarVisor();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !visor.hidden) cerrarVisor();
  });

  // ---------- Año en el pie de página ----------
  document.getElementById("anio").textContent = new Date().getFullYear();
});
