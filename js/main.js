// ================================
// SUPABASE
// ================================

const SUPABASE_URL =
  "https://butfmjiweebysxnebauh.supabase.co";

const SUPABASE_KEY =
  "sb_publishable_GlYqr6HhT8s_JJfNCpt15w_gpe2Yg6O";

const supabaseClient =
  window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
  );


// ================================
// KIỂM TRA ĐĂNG NHẬP
// ================================

async function checkLogin() {

  const {
    data: { session }
  } =
    await supabaseClient.auth.getSession();

  if (!session) {

    window.location.href =
      "login.html";

    return false;
  }

  return true;
}


// ================================
// ĐĂNG XUẤT
// ================================

async function logout() {

  const logoutButton =
    document.getElementById(
      "logout-button"
    );

  if (logoutButton) {

    logoutButton.disabled = true;

    logoutButton.textContent =
      "Đang đăng xuất...";
  }


  const { error } =
    await supabaseClient.auth.signOut();


  if (error) {

    console.error(
      "Lỗi đăng xuất:",
      error
    );

    if (logoutButton) {

      logoutButton.disabled = false;

      logoutButton.textContent =
        "Đăng xuất";
    }

    alert(
      "Không thể đăng xuất. Vui lòng thử lại."
    );

    return;
  }


  window.location.href =
    "login.html";
}


// ================================
// MAIN
// ================================

document.documentElement.classList.add(
  "tab-loading"
);
    // ================================
    // HOME - THỐNG KÊ NHANH
    // ================================

    async function loadHomeStatistics() {

      const homeStats =
        document.getElementById("home-stats");

      if (!homeStats) {
        return;
      }

      const {
        data: members,
        error
      } =
        await supabaseClient
          .from("profile_directory")
          .select("gen");

      if (error) {

        console.error(
          "Lỗi lấy dữ liệu thống kê Home:",
          error
        );

        homeStats.innerHTML = `
          <div class="home-empty-state">
            Đang cập nhật
          </div>
        `;

        return;
      }

      const totalMembers =
        members?.length || 0;

      let currentGen = "—";

const gens = (members || [])
  .map(member => {
    const match = String(member.gen || "").match(/\d+(?:\.\d+)?/);
    return match ? Number(match[0]) : null;
  })
  .filter(gen => gen !== null);

if (gens.length > 0) {
  currentGen = `Gen ${Math.max(...gens)}`;
}

      // Sau này muốn thêm thống kê
      // chỉ cần thêm object vào đây.
      const statistics = [

        {
          icon: "♟",
          number: totalMembers,
          label: "Tổng thành viên"
        },

        {
          icon: "★",
          number: currentGen,
          label: "Hiện tại"
        }

      ];

      homeStats.innerHTML =
        statistics.map(
          (stat, index) => `

            ${
              index > 0
                ? '<div class="home-stat-divider"></div>'
                : ""
            }

            <div class="home-stat-item">

              <div class="home-stat-icon">
                ${stat.icon}
              </div>

              <div class="home-stat-number">
                ${stat.number}
              </div>

              <div class="home-stat-label">
                ${stat.label}
              </div>

            </div>

          `
        ).join("");
    }

document.addEventListener(
  "DOMContentLoaded",
  async () => {

    // ================================
    // KIỂM TRA LOGIN
    // ================================

    const isLoggedIn =
      await checkLogin();

    if (!isLoggedIn) {
      return;
    }

    // ================================
    // USER ACCOUNT
    // ================================

    const accountFullName =
      document.getElementById(
        "account-full-name"
      );

    const accountUsername =
      document.getElementById(
        "account-username"
      );


    const {
      data: { user }
    } =
      await supabaseClient.auth.getUser();


    if (user) {

      // ================================
      // USERNAME
      // ================================

      const username =
        user.email
          ?.replace(
            "@accounts.psc.example.com",
            ""
          );


      if (accountUsername) {

        accountUsername.textContent =
          username
            ? `@${username}`
            : "@username";
      }


      // ================================
      // PROFILE
      // ================================

      const {
        data: profile,
        error: profileError
      } =
        await supabaseClient
          .from("profiles")
          .select(
            "full_name, username, can_manage"
          )
          .eq(
            "id",
            user.id
          )
          .maybeSingle();


      if (profileError) {

        console.error(
          "Lỗi lấy Profile:",
          profileError
        );

      }

      
      const homeUserName = document.getElementById("home-user-name");

      if (homeUserName) {
          homeUserName.textContent = profile.full_name || "Bạn";
      }


      if (profile) {

        if (
            accountFullName &&
            profile.full_name
        ) {

            accountFullName.textContent =
                profile.full_name;

        }


        if (
            accountUsername &&
            profile.username
        ) {

            accountUsername.textContent =
                `@${profile.username}`;

        }


        // ================================
        // QUẢN LÍ
        // ================================

        const manageAccountButton =
            document.getElementById(
                "manage-account-button"
            );

        if (
            manageAccountButton &&
            profile.can_manage === true
        ) {

            manageAccountButton.style.display =
                "block";

            manageAccountButton.addEventListener(
                "click",
                event => {

                    event.stopPropagation();

                    window.open(
                        "admin/",
                        "_blank"
                    );

                }
            );

        }

    }

    }
    
    // Load thống kê Home
    loadHomeStatistics();

    // ================================
    // ACCOUNT MENU
    // ================================

    const accountButton =
      document.getElementById(
        "account-button"
      );

    const accountDropdown =
      document.getElementById(
        "account-dropdown"
      );

    const logoutButton =
      document.getElementById(
        "logout-button"
      );


    if (
      accountButton &&
      accountDropdown
    ) {

      accountButton.addEventListener(
        "click",
        event => {

          event.stopPropagation();

          accountDropdown.classList.toggle(
            "active"
          );

        }
      );


      document.addEventListener(
        "click",
        () => {

          accountDropdown.classList.remove(
            "active"
          );

        }
      );

    }


    // ================================
    // LOGOUT
    // ================================

    if (logoutButton) {

      logoutButton.addEventListener(
        "click",
        logout
      );

    }


    // ================================
    // TAB SYSTEM
    // ================================

    const tabs =
      document.querySelectorAll(
        ".menu a[data-tab]"
      );

    const contents =
      document.querySelectorAll(
        ".tab-content"
      );


    if (
      !tabs.length ||
      !contents.length
    ) {

      document.documentElement.classList.remove(
        "tab-loading"
      );

      return;
    }


    function activateTab(
      tabName,
      updateUrl = true
    ) {

      // Nếu tab không tồn tại → Home
      const targetTab =
        [...tabs].find(
          tab =>
            tab.dataset.tab ===
            tabName
        );


      if (!targetTab) {

        tabName = "home";

      }


      // Active navigation
      tabs.forEach(tab => {

        tab.classList.toggle(
          "active",
          tab.dataset.tab ===
            tabName
        );

      });


      // Hiện đúng nội dung
      contents.forEach(
        content => {

          content.classList.toggle(
            "active",
            content.dataset
              .tabContent ===
              tabName
          );

        }
      );


      // Lưu tab vào URL
      if (updateUrl) {

        history.replaceState(
          null,
          "",
          `#${tabName}`
        );

      }
      // Refresh dữ liệu Members mỗi khi mở tab
      if (tabName === "members" &&
          typeof loadMembers === "function") {

        loadMembers();

      }
    }


    // ================================
    // BẤM TAB
    // ================================

    tabs.forEach(tab => {

      tab.addEventListener(
        "click",
        event => {

          event.preventDefault();

          const tabName =
            tab.dataset.tab;

          if (!tabName) {
            return;
          }

          activateTab(
            tabName
          );

        }
      );

    });


    // ================================
    // TAB KHI RELOAD
    // ================================

    const savedTab =
      window.location.hash.replace(
        "#",
        ""
      );


    if (savedTab) {

      activateTab(
        savedTab,
        false
      );

    } else {

      activateTab(
        "home",
        true
      );

    }


    document.documentElement.classList.remove(
      "tab-loading"
    );

  }
);