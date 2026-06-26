(function(){
  "use strict";

  /* ===== TOAST ===== */
  const toastStack = document.getElementById('toastStack');
  function showToast(msg, ms=2600){
    const t = document.createElement('div');
    t.className = 'toast';
    t.textContent = msg;
    toastStack.appendChild(t);
    requestAnimationFrame(()=> t.classList.add('show'));
    setTimeout(()=>{ t.classList.remove('show'); setTimeout(()=> t.remove(), 350); }, ms);
  }

  /* ===== HEADER SCROLL ===== */
  const header = document.getElementById('siteHeader');
  const sections = document.querySelectorAll('section[id], footer[id]');
  const navLinks = document.querySelectorAll('.nav-link');
  function onScroll(){
    header.classList.toggle('solid', window.scrollY > 40);
    document.getElementById('toTop').classList.toggle('show', window.scrollY > 700);
    let current = sections[0] && sections[0].id;
    const probe = window.scrollY + window.innerHeight * 0.3;
    sections.forEach(sec=>{ if(probe >= sec.offsetTop) current = sec.id; });
    navLinks.forEach(a=>{ a.classList.toggle('active', a.dataset.target === current); });
  }
  window.addEventListener('scroll', onScroll, {passive:true});
  onScroll();

  /* ===== SMOOTH SCROLL ===== */
  document.querySelectorAll('a.nav-link, a.m-link').forEach(a=>{
    a.addEventListener('click', e=>{
      e.preventDefault();
      const target = document.getElementById(a.dataset.target);
      if(target) window.scrollTo({top: target.offsetTop - 70, behavior:'smooth'});
      mobileMenu.classList.remove('open');
      burger.classList.remove('open');
    });
  });

  /* ===== MOBILE MENU ===== */
  const burger = document.getElementById('burgerBtn');
  const mobileMenu = document.getElementById('mobileMenu');
  burger.addEventListener('click', ()=>{ burger.classList.toggle('open'); mobileMenu.classList.toggle('open'); });

  /* ===== BACK TO TOP ===== */
  document.getElementById('toTop').addEventListener('click', ()=>{ window.scrollTo({top:0, behavior:'smooth'}); });

  /* ===== REVEAL ===== */
  const revealEls = document.querySelectorAll('.reveal');
  const io = new IntersectionObserver((entries)=>{
    entries.forEach(en=>{ if(en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target); } });
  }, {threshold:0.15});
  revealEls.forEach((el,i)=>{ el.style.transitionDelay = (i%4)*70 + 'ms'; io.observe(el); });

  /* ===== AUTH STATE ===== */
  // Simple in-memory user store (demo)
  let users = JSON.parse(localStorage.getItem('vltrix_users') || '[]');
  let currentUser = JSON.parse(localStorage.getItem('vltrix_session') || 'null');

  function saveUsers(){ localStorage.setItem('vltrix_users', JSON.stringify(users)); }
  function saveSession(){ localStorage.setItem('vltrix_session', JSON.stringify(currentUser)); }

  const userBtn = document.getElementById('userBtn');
  const mobileUserBtn = document.getElementById('mobileUserBtn');

  function updateUserUI(){
    if(currentUser){
      userBtn.textContent = currentUser.name.split(' ')[0];
      userBtn.classList.add('logged');
      mobileUserBtn.textContent = currentUser.name.split(' ')[0];
    } else {
      userBtn.textContent = 'Iniciar sesión';
      userBtn.classList.remove('logged');
      mobileUserBtn.textContent = 'Iniciar sesión';
    }
  }
  updateUserUI();

  /* Auth modal open */
  function openAuthModal(){
    document.getElementById('loginPanel').style.display = '';
    document.getElementById('registerPanel').style.display = 'none';
    document.getElementById('authModal').classList.add('open');
  }
  function openAccountModal(){
    document.getElementById('accountGreeting').textContent = '¡Hola, ' + currentUser.name + '!';
    // Pre-fill address if saved
    if(currentUser.address){
      document.getElementById('addrLine1').value = currentUser.address.line1 || '';
      document.getElementById('addrSector').value = currentUser.address.sector || '';
      document.getElementById('addrRef').value = currentUser.address.ref || '';
    }
    document.getElementById('accountModal').classList.add('open');
  }

  userBtn.addEventListener('click', ()=>{
    if(currentUser) openAccountModal();
    else openAuthModal();
  });
  mobileUserBtn.addEventListener('click', ()=>{
    mobileMenu.classList.remove('open');
    burger.classList.remove('open');
    if(currentUser) openAccountModal();
    else openAuthModal();
  });

  document.getElementById('authClose').addEventListener('click', ()=> document.getElementById('authModal').classList.remove('open'));
  document.getElementById('accountClose').addEventListener('click', ()=> document.getElementById('accountModal').classList.remove('open'));

  /* Switch panels */
  document.getElementById('goRegister').addEventListener('click', ()=>{
    document.getElementById('loginPanel').style.display = 'none';
    document.getElementById('registerPanel').style.display = '';
  });
  document.getElementById('goLogin').addEventListener('click', ()=>{
    document.getElementById('loginPanel').style.display = '';
    document.getElementById('registerPanel').style.display = 'none';
  });

  /* Login */
  document.getElementById('loginSubmit').addEventListener('click', ()=>{
    const email = document.getElementById('loginEmail').value.trim().toLowerCase();
    const pass = document.getElementById('loginPass').value;
    const user = users.find(u => u.email === email && u.pass === pass);
    if(!user){ showToast('Correo o contraseña incorrectos'); return; }
    currentUser = user;
    saveSession();
    updateUserUI();
    document.getElementById('authModal').classList.remove('open');
    showToast('¡Bienvenido de vuelta, ' + user.name + '!');
  });

  /* Register */
  document.getElementById('registerSubmit').addEventListener('click', ()=>{
    const name = document.getElementById('regName').value.trim();
    const last = document.getElementById('regLastName').value.trim();
    const email = document.getElementById('regEmail').value.trim().toLowerCase();
    const pass = document.getElementById('regPass').value;
    if(!name || !last || !email || !pass){ showToast('Completa todos los campos'); return; }
    if(pass.length < 6){ showToast('La contraseña debe tener al menos 6 caracteres'); return; }
    if(users.find(u => u.email === email)){ showToast('Ya existe una cuenta con ese correo'); return; }
    const user = {name: name + ' ' + last, email, pass, address: null};
    users.push(user);
    saveUsers();
    currentUser = user;
    saveSession();
    updateUserUI();
    document.getElementById('authModal').classList.remove('open');
    showToast('¡Cuenta creada! Bienvenido, ' + name + '.');
  });

  /* Save address */
  document.getElementById('saveAddr').addEventListener('click', ()=>{
    const line1 = document.getElementById('addrLine1').value.trim();
    const sector = document.getElementById('addrSector').value.trim();
    const ref = document.getElementById('addrRef').value.trim();
    if(!line1 || !sector){ showToast('Agrega tu calle y sector'); return; }
    currentUser.address = {line1, sector, city:'Santo Domingo', ref};
    // Update in users array
    const idx = users.findIndex(u => u.email === currentUser.email);
    if(idx >= 0) users[idx] = currentUser;
    saveUsers(); saveSession();
    showToast('Dirección guardada');
    document.getElementById('accountModal').classList.remove('open');
  });

  /* Logout */
  document.getElementById('logoutBtn').addEventListener('click', ()=>{
    currentUser = null;
    localStorage.removeItem('vltrix_session');
    updateUserUI();
    document.getElementById('accountModal').classList.remove('open');
    showToast('Sesión cerrada');
  });

  /* ===== CART ===== */
  let cart = [];
  const cartDrawer = document.getElementById('cartDrawer');
  const overlay = document.getElementById('overlay');
  const cartItemsEl = document.getElementById('cartItems');
  const cartTotalEl = document.getElementById('cartTotal');
  const cartCountEl = document.getElementById('cartCount');

  function money(n){ return 'RD$ ' + n.toLocaleString('es-DO'); }
  function openCart(){ cartDrawer.classList.add('open'); overlay.classList.add('open'); }
  function closeCart(){ cartDrawer.classList.remove('open'); overlay.classList.remove('open'); }

  document.getElementById('cartToggle').addEventListener('click', openCart);
  document.getElementById('cartClose').addEventListener('click', closeCart);
  overlay.addEventListener('click', ()=>{ closeCart(); });

  function renderCart(){
    const totalQty = cart.reduce((s,i)=> s+i.qty, 0);
    cartCountEl.textContent = totalQty;
    cartCountEl.classList.toggle('show', totalQty > 0);
    if(cart.length === 0){
      cartItemsEl.innerHTML = '<div class="cart-empty">Tu carrito está vacío.<br>Añade una pieza desde la colección.</div>';
      cartTotalEl.textContent = money(0);
      return;
    }
    cartItemsEl.innerHTML = cart.map(item => `
      <div class="cart-item" data-id="${item.id}">
        <div class="ci-art">
          <svg viewBox="0 0 24 24" fill="none" stroke-width="1.4"><path d="M7 3 L12 6 L17 3 L21 7 L18 10 L18 21 L6 21 L6 10 L3 7 Z"/></svg>
        </div>
        <div class="ci-info">
          <h4>${item.name}</h4>
          <div class="ci-meta">${money(item.price)} c/u</div>
          <div class="ci-qty">
            <button class="qty-down" aria-label="Restar">−</button>
            <span>${item.qty}</span>
            <button class="qty-up" aria-label="Sumar">+</button>
          </div>
          <button class="ci-remove">Quitar</button>
        </div>
      </div>
    `).join('');
    const total = cart.reduce((s,i)=> s + i.price*i.qty, 0);
    cartTotalEl.textContent = money(total);
    cartItemsEl.querySelectorAll('.cart-item').forEach(row=>{
      const id = row.dataset.id;
      row.querySelector('.qty-up').addEventListener('click', ()=> changeQty(id, 1));
      row.querySelector('.qty-down').addEventListener('click', ()=> changeQty(id, -1));
      row.querySelector('.ci-remove').addEventListener('click', ()=> removeItem(id));
    });
  }

  function changeQty(id, delta){
    const item = cart.find(i=> i.id === id);
    if(!item) return;
    item.qty += delta;
    if(item.qty <= 0) cart = cart.filter(i=> i.id !== id);
    renderCart();
  }
  function removeItem(id){ cart = cart.filter(i=> i.id !== id); renderCart(); }

  document.querySelectorAll('.card').forEach(card=>{
    const btn = card.querySelector('.add-btn');
    btn.addEventListener('click', ()=>{
      const id = card.dataset.id;
      const name = card.dataset.name;
      const price = parseInt(card.dataset.price, 10);
      const existing = cart.find(i=> i.id === id);
      if(existing){ existing.qty += 1; } else { cart.push({id, name, price, qty:1}); }
      renderCart();
      const label = btn.querySelector('.add-label');
      const original = label.textContent;
      btn.classList.add('added');
      label.textContent = 'Añadido';
      setTimeout(()=>{ btn.classList.remove('added'); label.textContent = original; }, 1400);
      showToast(name + ' se añadió al carrito');
    });
  });

  /* ===== CHECKOUT ===== */
  function showStep(id){
    document.querySelectorAll('.checkout-step').forEach(s=> s.classList.remove('active'));
    document.getElementById(id).classList.add('active');
  }

  document.getElementById('checkoutBtn').addEventListener('click', ()=>{
    if(cart.length === 0){ showToast('Tu carrito está vacío todavía'); return; }
    closeCart();
    // Pre-fill if user logged in with saved address
    if(currentUser){
      document.getElementById('chkName').value = currentUser.name || '';
      if(currentUser.address){
        document.getElementById('chkAddr').value = (currentUser.address.line1 || '') + (currentUser.address.sector ? ', ' + currentUser.address.sector : '');
      }
    }
    showStep('stepDelivery');
    document.getElementById('checkoutModal').classList.add('open');
  });

  document.getElementById('checkoutClose').addEventListener('click', ()=>{
    document.getElementById('checkoutModal').classList.remove('open');
  });

  document.getElementById('toPayment').addEventListener('click', ()=>{
    const name = document.getElementById('chkName').value.trim();
    const phone = document.getElementById('chkPhone').value.trim();
    const addr = document.getElementById('chkAddr').value.trim();
    if(!name || !phone || !addr){ showToast('Completa todos los campos de entrega'); return; }
    showStep('stepPayment');
  });

  document.getElementById('backToDelivery').addEventListener('click', ()=> showStep('stepDelivery'));

  /* Card number formatting */
  document.getElementById('cardNum').addEventListener('input', function(){
    let v = this.value.replace(/\D/g,'').substring(0,16);
    this.value = v.match(/.{1,4}/g)?.join(' ') || v;
  });
  document.getElementById('cardExp').addEventListener('input', function(){
    let v = this.value.replace(/\D/g,'').substring(0,4);
    if(v.length >= 3) v = v.substring(0,2) + ' / ' + v.substring(2);
    this.value = v;
  });

  document.getElementById('toConfirm').addEventListener('click', ()=>{
    const num = document.getElementById('cardNum').value.replace(/\s/g,'');
    const name = document.getElementById('cardName').value.trim();
    const exp = document.getElementById('cardExp').value.trim();
    const cvv = document.getElementById('cardCvv').value.trim();
    if(num.length < 16 || !name || !exp || !cvv){ showToast('Completa los datos de tu tarjeta'); return; }
    // Build summary
    const total = cart.reduce((s,i)=> s + i.price*i.qty, 0);
    const itemsList = cart.map(i=> `${i.name} ×${i.qty} — ${money(i.price * i.qty)}`).join('<br>');
    const last4 = num.slice(-4);
    document.getElementById('orderSummary').innerHTML = `
      <strong style="color:var(--black);display:block;margin-bottom:8px;">Artículos</strong>
      ${itemsList}
      <strong style="color:var(--black);display:block;margin-top:12px;">Total: ${money(total)}</strong>
      <hr style="border:none;border-top:1px solid var(--line-light);margin:10px 0;">
      <strong style="color:var(--black);">Entrega:</strong> ${document.getElementById('chkAddr').value}, Santo Domingo<br>
      <strong style="color:var(--black);">Tarjeta:</strong> •••• •••• •••• ${last4}
    `;
    showStep('stepConfirm');
  });

  document.getElementById('backToPayment').addEventListener('click', ()=> showStep('stepPayment'));

  document.getElementById('placeOrder').addEventListener('click', ()=>{
    showStep('stepSuccess');
    cart = [];
    renderCart();
  });

  document.getElementById('closeSuccess').addEventListener('click', ()=>{
    document.getElementById('checkoutModal').classList.remove('open');
    showStep('stepDelivery');
  });

  /* ===== NEWSLETTER ===== */
  const form = document.getElementById('signupForm');
  const emailInput = document.getElementById('signupEmail');
  const msgEl = document.getElementById('signupMsg');
  const successEl = document.getElementById('signupSuccess');
  form.addEventListener('submit', e=>{
    e.preventDefault();
    const email = emailInput.value.trim();
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if(!valid){
      form.classList.add('error');
      msgEl.textContent = 'Escribe un correo válido para continuar.';
      msgEl.classList.add('error');
      return;
    }
    form.classList.remove('error');
    msgEl.textContent = '';
    msgEl.classList.remove('error');
    form.style.display = 'none';
    successEl.classList.add('show');
    showToast('Te sumaste al acceso anticipado');
  });
  emailInput.addEventListener('input', ()=>{ form.classList.remove('error'); msgEl.textContent = ''; });

  /* ===== SOCIAL ===== */
  document.querySelectorAll('.social-btn').forEach(btn=>{
    btn.addEventListener('click', ()=>{ showToast('Agrega tu enlace de ' + btn.dataset.network + ' en el código para activar este botón'); });
  });

})();