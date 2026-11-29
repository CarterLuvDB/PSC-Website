// ========================================
// PSC MANAGEMENT CENTER
// ========================================


// ========================================
// SUPABASE
// ========================================

const SUPABASE_URL =
    "https://butfmjiweebysxnebauh.supabase.co";

const SUPABASE_KEY =
    "sb_publishable_GlYqr6HhT8s_JJfNCpt15w_gpe2Yg6O";

const supabaseClient =
    supabase.createClient(
        SUPABASE_URL,
        SUPABASE_KEY
    );


// ========================================
// DOM
// ========================================

const adminPage =
    document.getElementById("admin-page");

const adminSubtitle =
    document.getElementById("admin-subtitle");

const adminTabs =
    document.getElementById("admin-tabs");

const adminContent =
    document.getElementById("admin-content");

const adminMessage =
    document.getElementById("admin-message");


// ========================================
// REDIRECT LOGIN
// ========================================

function goToLogin() {

    window.location.href =
        "../login code/login.html";

}


// ========================================
// DENY ACCESS
// ========================================

function denyAccess(message) {

    if (adminTabs) {
        adminTabs.style.display = "none";
    }

    if (adminContent) {
        adminContent.style.display = "none";
    }

    if (adminSubtitle) {
        adminSubtitle.textContent =
            "Truy cập bị từ chối";
    }

    if (adminMessage) {
        adminMessage.textContent =
            message;
    }

}


// ========================================
// CHECK ACCESS
// ========================================

async function checkAdminAccess() {

    try {

        // -------------------------------
        // CHECK SESSION
        // -------------------------------

        const {
            data: {
                session
            },
            error: sessionError
        } =
            await supabaseClient
                .auth
                .getSession();


        if (sessionError) {

            console.error(
                "Session error:",
                sessionError
            );

            goToLogin();

            return;

        }


        // -------------------------------
        // NOT LOGGED IN
        // -------------------------------

        if (!session) {

            goToLogin();

            return;

        }


        // -------------------------------
        // GET PROFILE
        // -------------------------------

        const {
            data: profile,
            error: profileError
        } =
            await supabaseClient
                .from("profiles")
                .select(
                    "full_name, username, can_manage, is_admin"
                )
                .eq(
                    "id",
                    session.user.id
                )
                .single();


        if (profileError) {

            console.error(
                "Profile error:",
                profileError
            );

            denyAccess(
                "Không thể kiểm tra quyền truy cập."
            );

            return;

        }


        // -------------------------------
        // CHECK MANAGEMENT PERMISSION
        // -------------------------------

        if (
            profile.can_manage !== true
        ) {

            denyAccess(
                "Bạn không có quyền truy cập Management Center."
            );

            return;

        }


        // -------------------------------
        // ACCESS GRANTED
        // -------------------------------

        if (adminSubtitle) {

            adminSubtitle.textContent =
                profile.full_name ||
                profile.username ||
                "Quản lí PSC";

        }


        if (adminMessage) {
            adminMessage.style.display =
                "none";
        }


        if (adminTabs) {
            adminTabs.style.display =
                "flex";
        }


        if (adminContent) {
            adminContent.style.display =
                "block";
        }


        // -------------------------------
        // ADMIN STATUS
        // -------------------------------

        if (
            profile.is_admin === true
        ) {

            adminPage.classList.add(
                "is-admin"
            );

        }


    } catch (error) {

        console.error(
            "Management Center error:",
            error
        );

        denyAccess(
            "Đã xảy ra lỗi khi kiểm tra quyền truy cập."
        );

    }

}


// ========================================
// TAB SYSTEM
// ========================================

function setupTabs() {

    const tabs =
        document.querySelectorAll(
            ".admin-tab"
        );

    const panels =
        document.querySelectorAll(
            ".admin-panel"
        );


    tabs.forEach(tab => {

        tab.addEventListener(
            "click",
            () => {

                const target =
                    tab.dataset.adminTab;


                // -------------------------
                // TAB ACTIVE
                // -------------------------

                tabs.forEach(item => {

                    item.classList.remove(
                        "active"
                    );

                });

                tab.classList.add(
                    "active"
                );


                // -------------------------
                // PANEL ACTIVE
                // -------------------------

                panels.forEach(panel => {

                    if (
                        panel.dataset.adminPanel ===
                        target
                    ) {

                        panel.classList.add(
                            "active"
                        );

                    } else {

                        panel.classList.remove(
                            "active"
                        );

                    }

                });

            }
        );

    });

}


// ========================================
// INIT
// ========================================

document.addEventListener(
    "DOMContentLoaded",
    async () => {

        setupTabs();

        await checkAdminAccess();

    }
);