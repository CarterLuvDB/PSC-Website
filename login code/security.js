/* =========================
   SECURITY SETTINGS
========================= */

document.addEventListener(
    "DOMContentLoaded",
    async () => {

        const supabaseUrl =
            "https://butfmjiweebysxnebauh.supabase.co";

        const supabaseKey =
            "sb_publishable_GlYqr6HhT8s_JJfNCpt15w_gpe2Yg6O";

        const securitySupabase =
            window.supabase.createClient(
                supabaseUrl,
                supabaseKey
            );


        /* =========================
           ELEMENTS
        ========================= */

        const usernameElement =
            document.getElementById(
                "security-username"
            );

        const currentPassword =
            document.getElementById(
                "security-current-password"
            );

        const newPassword =
            document.getElementById(
                "security-new-password"
            );

        const confirmPassword =
            document.getElementById(
                "security-confirm-password"
            );

        const submitButton =
            document.getElementById(
                "security-change-password"
            );

        const message =
            document.getElementById(
                "security-message"
            );


        /* =========================
           CHECK ELEMENTS
        ========================= */

        if (
            !usernameElement ||
            !currentPassword ||
            !newPassword ||
            !confirmPassword ||
            !submitButton ||
            !message
        ) {
            return;
        }


        /* =========================
           CHECK LOGIN
        ========================= */

        const {
            data: {
                user
            }
        } =
            await securitySupabase.auth.getUser();

        if (!user) {
            return;
        }


        /* =========================
           LOAD USERNAME
        ========================= */

        const {
            data: profile,
            error: profileError
        } =
            await securitySupabase
                .from("profiles")
                .select("username")
                .eq("id", user.id)
                .maybeSingle();

        if (
            !profileError &&
            profile
        ) {

            usernameElement.textContent =
                profile.username
                    ? `@${profile.username}`
                    : "Chưa có username";
        }


        /* =========================
           PASSWORD VISIBILITY
        ========================= */

        document
            .querySelectorAll(
                ".security-password-toggle"
            )
            .forEach(button => {

                button.addEventListener(
                    "click",
                    () => {

                        const inputId =
                            button.dataset.target;

                        const input =
                            document.getElementById(
                                inputId
                            );

                        if (!input) return;

                        const icon =
                            button.querySelector("img");

                        if (
                            input.type ===
                            "password"
                        ) {

                            input.type =
                                "text";

                            if (icon) {
                                icon.src =
                                    "images/icon/view.png";
                            }

                        } else {

                            input.type =
                                "password";

                            if (icon) {
                                icon.src =
                                    "images/icon/hide.png";
                            }
                        }
                    }
                );
            });


        /* =========================
           CHANGE PASSWORD
        ========================= */

        submitButton.addEventListener(
            "click",
            async () => {

                clearMessage();


                const current =
                    currentPassword.value.trim();

                const newPass =
                    newPassword.value;

                const confirm =
                    confirmPassword.value;


                /* =========================
                   VALIDATION
                ========================= */

                if (!current) {

                    showError(
                        "Vui lòng nhập mật khẩu hiện tại."
                    );

                    return;
                }

                if (!newPass) {

                    showError(
                        "Vui lòng nhập mật khẩu mới."
                    );

                    return;
                }

                if (newPass.length < 6) {

                    showError(
                        "Mật khẩu mới phải có ít nhất 6 ký tự."
                    );

                    return;
                }

                if (newPass !== confirm) {

                    showError(
                        "Mật khẩu xác nhận không trùng khớp."
                    );

                    return;
                }

                if (newPass === current) {

                    showError(
                        "Mật khẩu mới phải khác mật khẩu hiện tại."
                    );

                    return;
                }


                /* =========================
                   VERIFY CURRENT PASSWORD
                ========================= */

                submitButton.disabled =
                    true;

                submitButton.textContent =
                    "Đang kiểm tra...";


                const {
                    error: loginError
                } =
                    await securitySupabase
                        .auth
                        .signInWithPassword({
                            email: user.email,
                            password: current
                        });


                if (loginError) {

                    showError(
                        "Mật khẩu hiện tại không đúng."
                    );

                    resetButton();

                    return;
                }


                /* =========================
                   UPDATE PASSWORD
                ========================= */

                submitButton.textContent =
                    "Đang đổi mật khẩu...";


                const {
                    error: updateError
                } =
                    await securitySupabase
                        .auth
                        .updateUser({
                            password: newPass
                        });


                if (updateError) {

                    showError(
                        "Không thể đổi mật khẩu. Vui lòng thử lại."
                    );

                    console.error(
                        "Password update error:",
                        updateError
                    );

                    resetButton();

                    return;
                }


                /* =========================
                   SUCCESS
                ========================= */

                showSuccess(
                    "Đổi mật khẩu thành công."
                );

                currentPassword.value =
                    "";

                newPassword.value =
                    "";

                confirmPassword.value =
                    "";

                resetButton();

            }
        );


        /* =========================
           HELPERS
        ========================= */

        function showError(text) {

            message.textContent =
                text;

            message.className =
                "security-message error";
        }


        function showSuccess(text) {

            message.textContent =
                text;

            message.className =
                "security-message success";
        }


        function clearMessage() {

            message.textContent =
                "";

            message.className =
                "security-message";
        }


        function resetButton() {

            submitButton.disabled =
                false;

            submitButton.textContent =
                "Đổi mật khẩu";
        }

    }
);