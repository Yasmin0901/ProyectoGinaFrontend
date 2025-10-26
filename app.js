document.addEventListener('DOMContentLoaded', () => {
    console.log("✅ JS cargado correctamente");

    const loginModal = document.getElementById('loginModal');
    const loginBtn = document.getElementById('loginBtn');
    const closeModal = document.getElementById('closeModal');
    const form = document.getElementById("formLogin");
    const userNameSpan = document.getElementById('userName');

    // --- Mostrar si hay usuario guardado en localStorage ---
    const savedAuth = localStorage.getItem('auth');
    if (savedAuth) {
        try {
            const { cuenta } = JSON.parse(savedAuth);
            if (userNameSpan) userNameSpan.textContent = ` ${cuenta}`;
            console.log("👤 Usuario guardado en localStorage:", cuenta);
        } catch (e) {
            console.warn("Error al leer localStorage:", e);
        }
    }

    if (!loginBtn || !loginModal || !closeModal || !form) {
        console.error("❌ Error: no se encontró alguno de los elementos del modal.");
        return;
    }

    // --- Abrir modal ---
    loginBtn.addEventListener('click', () => {
        console.log("🟢 Click en botón login");
        loginModal.style.display = 'block';
    });

    // --- Cerrar modal ---
    closeModal.addEventListener('click', () => {
        console.log("🟡 Cerrar modal");
        loginModal.style.display = 'none';
    });

    window.addEventListener('click', (e) => {
        if (e.target === loginModal) {
            loginModal.style.display = 'none';
        }
    });

    // --- Envío del formulario ---
    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const login = document.getElementById("login").value.trim();
        const contrasena = document.getElementById("password").value;

        console.log("Intento de login con:", { login, contrasena });

        try {
            const res = await fetch("http://localhost:3000/api/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ cuenta: login, contrasena })
            });

            let data;
            try {
                data = await res.json();
            } catch {
                data = {};
            }

            if (res.ok && data.usuario?.cuenta) {
                const cuenta = data.usuario.cuenta;

                
                localStorage.setItem("auth", JSON.stringify({ cuenta, contrasena }));

                
                if (userNameSpan) userNameSpan.textContent = ` ${cuenta}`;
                Swal.fire({
                    icon: 'success',
                    title: '¡Acceso permitido!',
                    text: `Bienvenido ${cuenta}`,
                    timer: 2000,
                    showConfirmButton: false
                });

                // Cerrar modal
                loginModal.style.display = 'none';

                console.log("💾 Guardado en localStorage:", { cuenta, contrasena });
            } else {
                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: data?.error ?? `Error ${res.status}: ${res.statusText}`
                });

                // Limpiar campos
                document.getElementById("login").value = "";
                document.getElementById("password").value = "";
            }
        } catch (err) {
            console.error("Error al conectar con el servidor:", err);
            Swal.fire({
                icon: 'error',
                title: 'Error de conexión',
                text: 'No se pudo conectar con el servidor'
            });
        }
    });
});


