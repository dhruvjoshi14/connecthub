/* ===== ConnectHub - Main Script (Backend Connected) ===== */

const API_URL = 'http://localhost:5000/api';

// ---------- Session & Token Helpers ----------

// Get currently logged-in user details
function getSession() {
  const session = localStorage.getItem("connecthub_session");
  return session ? JSON.parse(session) : null;
}

// Save login session details
function setSession(user) {
  localStorage.setItem("connecthub_session", JSON.stringify(user));
}

// Get the stored JWT token
function getToken() {
  return localStorage.getItem("connecthub_token");
}

// Save the JWT token
function setToken(token) {
  localStorage.setItem("connecthub_token", token);
}

// Clear session and token (logout)
function clearSession() {
  localStorage.removeItem("connecthub_session");
  localStorage.removeItem("connecthub_token");
}

// Get standard headers for API calls
function getAuthHeaders() {
  const token = getToken();
  return {
    "Content-Type": "application/json",
    "Authorization": token ? `Bearer ${token}` : ""
  };
}

// ---------- Page Logic ----------

// Run setup when the page loads
document.addEventListener("DOMContentLoaded", function () {
  // Detect page by checking for unique elements
  if (document.getElementById("loginForm")) {
    setupLogin();
  } else if (document.getElementById("registerForm")) {
    setupRegister();
  } else if (document.getElementById("postBtn")) {
    setupHome();
  } else if (document.getElementById("profileName")) {
    setupProfile();
  }
});

// ---------- Login Page ----------

function setupLogin() {
  // If already logged in, redirect to home feed
  if (getSession()) {
    window.location.href = "index.html";
    return;
  }

  const form = document.getElementById("loginForm");
  const message = document.getElementById("loginMessage");

  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;

    message.textContent = "Logging in...";
    message.className = "form-message";

    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (response.ok) {
        // Save token and user details to localStorage
        setToken(data.token);
        setSession(data.user);
        
        message.textContent = "Login successful! Redirecting...";
        message.className = "form-message success";

        setTimeout(() => {
          window.location.href = "index.html";
        }, 800);
      } else {
        message.textContent = data.message || "Invalid email or password.";
        message.className = "form-message error";
      }
    } catch (error) {
      console.error("Login error:", error);
      message.textContent = "Failed to connect to server.";
      message.className = "form-message error";
    }
  });
}

// ---------- Register Page ----------

function setupRegister() {
  // If already logged in, redirect to home feed
  if (getSession()) {
    window.location.href = "index.html";
    return;
  }

  const form = document.getElementById("registerForm");
  const message = document.getElementById("registerMessage");

  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    const name = document.getElementById("registerName").value.trim();
    const email = document.getElementById("registerEmail").value.trim();
    const password = document.getElementById("registerPassword").value;
    const confirm = document.getElementById("registerConfirm").value;

    // Check if passwords match
    if (password !== confirm) {
      message.textContent = "Passwords do not match.";
      message.className = "form-message error";
      return;
    }

    message.textContent = "Creating account...";
    message.className = "form-message";

    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password })
      });

      const data = await response.json();

      if (response.ok) {
        message.textContent = "Registration successful! Redirecting to login...";
        message.className = "form-message success";

        // Redirect to login after a short delay
        setTimeout(function () {
          window.location.href = "login.html";
        }, 1200);
      } else {
        message.textContent = data.message || "Registration failed.";
        message.className = "form-message error";
      }
    } catch (error) {
      console.error("Registration error:", error);
      message.textContent = "Failed to connect to server.";
      message.className = "form-message error";
    }
  });
}

// ---------- Home Page ----------

async function setupHome() {
  // Redirect to login if not logged in
  const session = getSession();
  if (!session) {
    window.location.href = "login.html";
    return;
  }

  // Show welcome message with user name
  document.getElementById("welcomeUser").textContent = session.name;

  // Logout button
  document.getElementById("logoutBtn").addEventListener("click", function () {
    clearSession();
    window.location.href = "login.html";
  });

  // Create post
  const postBtn = document.getElementById("postBtn");
  const postContent = document.getElementById("postContent");
  const postMessage = document.getElementById("postMessage");

  postBtn.addEventListener("click", async function () {
    const content = postContent.value.trim();
    if (content === "") {
      postMessage.textContent = "Post cannot be empty.";
      postMessage.className = "form-message error";
      return;
    }

    postMessage.textContent = "Posting...";
    postMessage.className = "form-message";

    try {
      const response = await fetch(`${API_URL}/posts`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({ content })
      });

      const data = await response.json();

      if (response.ok) {
        postContent.value = "";
        postMessage.textContent = "Post created!";
        postMessage.className = "form-message success";
        setTimeout(function () {
          postMessage.textContent = "";
        }, 1500);

        renderPosts();
      } else {
        postMessage.textContent = data.message || "Failed to create post.";
        postMessage.className = "form-message error";
      }
    } catch (error) {
      console.error("Create post error:", error);
      postMessage.textContent = "Server connection error.";
      postMessage.className = "form-message error";
    }
  });

  renderPosts();
}

// Render all posts on the home page
async function renderPosts() {
  const postsList = document.getElementById("postsList");
  if (!postsList) return;

  try {
    const response = await fetch(`${API_URL}/posts`);
    const posts = await response.json();

    // Cache posts globally to check like status in event handlers
    window.allPosts = posts;

    if (posts.length === 0) {
      postsList.innerHTML = '<p class="empty-text">No posts yet. Be the first to post!</p>';
      return;
    }

    postsList.innerHTML = posts
      .map(function (post) {
        return buildPostHTML(post);
      })
      .join("");
  } catch (error) {
    console.error("Render posts error:", error);
    postsList.innerHTML = '<p class="empty-text error">Error loading posts. Please check your backend.</p>';
  }
}

// Build HTML for a single post
function buildPostHTML(post) {
  const session = getSession();
  const hasLiked = session && post.likedBy && post.likedBy.includes(session.id);

  // Build comments HTML
  const commentsHTML = post.comments
    .map(function (c) {
      return (
        '<div class="comment">' +
        '<span class="comment-author">' + escapeHTML(c.authorName) + ":</span> " +
        escapeHTML(c.text) +
        "</div>"
      );
    })
    .join("");

  return (
    '<div class="post" data-id="' + post.id + '">' +
      '<div class="post-header">' +
        '<span class="post-author">' + escapeHTML(post.authorName) + "</span>" +
        '<span class="post-date">' + post.date + "</span>" +
      "</div>" +
      '<div class="post-content">' + escapeHTML(post.content) + "</div>" +
      '<div class="post-actions">' +
        '<button class="btn ' + (hasLiked ? "btn-secondary" : "btn-primary") + '" onclick="toggleLike(\'' + post.id + '\')">' +
          "Like (" + post.likes + ")" +
        "</button>" +
        '<button class="btn btn-secondary" onclick="toggleComment(\'' + post.id + '\')">Comment</button>' +
      "</div>" +
      '<div class="comments-section" id="comments-' + post.id + '" style="display:none;">' +
        '<div class="comments-container" id="comments-list-' + post.id + '">' +
          commentsHTML +
        '</div>' +
        '<div class="comment-form">' +
          '<input type="text" placeholder="Write a comment..." id="comment-input-' + post.id + '" />' +
          '<button class="btn btn-primary" onclick="addComment(\'' + post.id + '\')">Send</button>' +
        '</div>' +
      "</div>" +
    "</div>"
  );
}

// Toggle like on a post
async function toggleLike(postId) {
  const session = getSession();
  if (!session) return;

  const post = (window.allPosts || []).find((p) => p.id === postId);
  if (!post) return;

  const hasLiked = post.likedBy && post.likedBy.includes(session.id);
  const endpoint = hasLiked ? `/posts/${postId}/unlike` : `/posts/${postId}/like`;

  try {
    const response = await fetch(`${API_URL}${endpoint}`, {
      method: "POST",
      headers: getAuthHeaders()
    });

    if (response.ok) {
      renderPosts();
    }
  } catch (error) {
    console.error("Like toggle error:", error);
  }
}

// Show or hide the comment section
function toggleComment(postId) {
  const section = document.getElementById("comments-" + postId);
  if (!section) return;
  if (section.style.display === "none") {
    section.style.display = "block";
  } else {
    section.style.display = "none";
  }
}

// Add a comment to a post
async function addComment(postId) {
  const session = getSession();
  if (!session) return;

  const input = document.getElementById("comment-input-" + postId);
  const text = input.value.trim();
  if (text === "") return;

  try {
    const response = await fetch(`${API_URL}/comments`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({
        postId: postId,
        comment: text
      })
    });

    if (response.ok) {
      input.value = "";
      await renderPosts();

      // Keep the comment section open after re-rendering
      const section = document.getElementById("comments-" + postId);
      if (section) section.style.display = "block";
    }
  } catch (error) {
    console.error("Add comment error:", error);
  }
}

// ---------- Profile Page ----------

async function setupProfile() {
  // Redirect to login if not logged in
  let session = getSession();
  if (!session) {
    window.location.href = "login.html";
    return;
  }

  // Logout button
  document.getElementById("logoutBtn").addEventListener("click", function () {
    clearSession();
    window.location.href = "login.html";
  });

  // Fetch updated profile information to display current follow counts
  try {
    const meRes = await fetch(`${API_URL}/auth/me`, {
      headers: getAuthHeaders()
    });
    if (meRes.ok) {
      const updatedUser = await meRes.json();
      setSession(updatedUser); // Update local session Cache
      session = updatedUser;
    }
  } catch (error) {
    console.error("Failed to fetch fresh user data:", error);
  }

  // Show profile info
  document.getElementById("profileName").textContent = session.name;
  document.getElementById("profileBio").textContent = session.bio || "This is a short bio about the user.";
  document.getElementById("followersCount").textContent = session.followers ? session.followers.length : 0;
  document.getElementById("followingCount").textContent = session.following ? session.following.length : 0;

  // Setup Follow / Unfollow button
  const followBtn = document.getElementById("followBtn");
  if (followBtn) {
    try {
      // Get other registered users to follow
      const usersRes = await fetch(`${API_URL}/auth/users`, {
        headers: getAuthHeaders()
      });
      
      if (usersRes.ok) {
        const users = await usersRes.json();
        
        // Find the first user that isn't the logged-in user (like the seeded ConnectHub Developer user)
        const targetUser = users.find(u => u._id !== session.id);
        
        if (targetUser) {
          const isFollowing = session.following && session.following.includes(targetUser._id);
          updateFollowButton(followBtn, isFollowing);

          // Clone node to clear prior click listeners
          const newFollowBtn = followBtn.cloneNode(true);
          followBtn.parentNode.replaceChild(newFollowBtn, followBtn);

          newFollowBtn.addEventListener("click", async function () {
            const path = isFollowing ? `/unfollow/${targetUser._id}` : `/follow/${targetUser._id}`;
            newFollowBtn.disabled = true;

            try {
              const res = await fetch(`${API_URL}${path}`, {
                method: "POST",
                headers: getAuthHeaders()
              });

              if (res.ok) {
                // Refresh profile data
                await setupProfile();
              }
            } catch (err) {
              console.error("Follow toggling error:", err);
            } finally {
              newFollowBtn.disabled = false;
            }
          });
        } else {
          // If no other user exists, hide the follow button since you can't follow yourself
          followBtn.style.display = "none";
        }
      }
    } catch (error) {
      console.error("Error configuring follow button:", error);
    }
  }

  renderUserPosts();
}

// Update follow button text and class based on follow state
function updateFollowButton(btn, isFollowing) {
  if (isFollowing) {
    btn.textContent = "Unfollow";
    btn.className = "btn btn-secondary";
  } else {
    btn.textContent = "Follow";
    btn.className = "btn btn-primary";
  }
}

// Render only the current user's posts on the profile page
async function renderUserPosts() {
  const list = document.getElementById("userPostsList");
  if (!list) return;

  const session = getSession();
  if (!session) return;

  try {
    const response = await fetch(`${API_URL}/posts`);
    if (response.ok) {
      const posts = await response.json();
      
      // Filter for posts created by the current user
      const userPosts = posts.filter((p) => p.authorId === session.id);

      if (userPosts.length === 0) {
        list.innerHTML = '<p class="empty-text">You have not posted anything yet.</p>';
        return;
      }

      list.innerHTML = userPosts
        .map(function (post) {
          return (
            '<div class="post">' +
              '<div class="post-header">' +
                '<span class="post-author">' + escapeHTML(post.authorName) + "</span>" +
                '<span class="post-date">' + post.date + "</span>" +
              '</div>' +
              '<div class="post-content">' + escapeHTML(post.content) + '</div>' +
              '<div class="post-actions">' +
                '<span class="post-date">Likes: ' + post.likes + " | Comments: " + post.comments.length + '</span>' +
              '</div>' +
            '</div>'
          );
        })
        .join("");
    }
  } catch (err) {
    console.error("Error loading user posts:", err);
    list.innerHTML = '<p class="empty-text error">Error loading your posts.</p>';
  }
}

// ---------- Utility ----------

// Escape HTML to prevent XSS when displaying user content
function escapeHTML(str) {
  if (!str) return '';
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}
