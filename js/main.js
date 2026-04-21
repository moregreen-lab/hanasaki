document.addEventListener('DOMContentLoaded', function(){
  
  // subtle hero motion
  var heroImg = document.getElementById('hmHeroImage');
  function updateHeroParallax(){
    if(!heroImg) return;
    var y = window.scrollY || window.pageYOffset;
    var scale = 1.08 + Math.min(y * 0.00008, 0.04);
    var translate = Math.min(y * 0.12, 42);
    heroImg.style.transform = 'translate3d(0,' + translate + 'px,0) scale(' + scale + ')';
  }
  updateHeroParallax();
  window.addEventListener('scroll', updateHeroParallax, { passive:true });

  // reveal on scroll
  var revealEls = document.querySelectorAll('#hanasaki-top-renewal [data-reveal]');
  if('IntersectionObserver' in window && revealEls.length){
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if(entry.isIntersecting){
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold:0.12 });
    revealEls.forEach(function(el){ io.observe(el); });
  } else {
    revealEls.forEach(function(el){ el.classList.add('is-visible'); });
  }

  // floating close
  var floating = document.getElementById('hmFloating');
  var floatingClose = document.getElementById('hmFloatingClose');
  if(floatingClose && floating){
    floatingClose.addEventListener('click', function(){
      floating.style.display = 'none';
    });
  }

  // load latest posts via WP REST API
  // 注意：WordPressが同じドメインのルートディレクトリにある前提のパスです。
  // 別の階層にある場合は '/wp-json/wp/v2/posts...' のパスを変更してください。
  var postsWrap = document.getElementById('hm-posts');
  if(postsWrap){
    var endpoint = '/wp-json/wp/v2/posts?per_page=6&_embed';
    fetch(endpoint)
      .then(function(res){ return res.json(); })
      .then(function(posts){
        if(!Array.isArray(posts) || !posts.length){
          postsWrap.innerHTML = '<p class="hm-posts__loading">記事がまだありません。</p>';
          return;
        }

        var html = posts.map(function(post){
          var embedded = post._embedded || {};
          var media = embedded['wp:featuredmedia'] && embedded['wp:featuredmedia'][0];
          var terms = embedded['wp:term'] && embedded['wp:term'][0];
          var thumb = media && media.source_url ? media.source_url : 'https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=1200&q=80';
          var cat = (terms && terms[0] && terms[0].name) ? terms[0].name : 'Journal';
          var title = post.title && post.title.rendered ? post.title.rendered : '';
          var excerptRaw = post.excerpt && post.excerpt.rendered ? post.excerpt.rendered.replace(/<[^>]*>/g,'') : '';
          var excerpt = excerptRaw.trim().slice(0, 80) + (excerptRaw.trim().length > 80 ? '…' : '');
          var date = post.date ? new Date(post.date).toLocaleDateString('ja-JP') : '';

          return ''
            + '<article class="hm-post">'
            +   '<a href="' + post.link + '">'
            +     '<div class="hm-post__thumb"><img src="' + thumb + '" alt="' + title + '"></div>'
            +     '<div class="hm-post__body">'
            +       '<div class="hm-post__cat">' + cat + '</div>'
            +       '<h3 class="hm-post__title">' + title + '</h3>'
            +       '<div class="hm-post__date">' + date + '</div>'
            +       '<div class="hm-post__excerpt">' + excerpt + '</div>'
            +       '<span class="hm-post__more">READ ARTICLE</span>'
            +     '</div>'
            +   '</a>'
            + '</article>';
        }).join('');

        postsWrap.innerHTML = html;
      })
      .catch(function(){
        postsWrap.innerHTML = '<p class="hm-posts__loading">記事の読み込みに失敗しました。記事一覧ページへの導線をご利用ください。</p>';
      });
  }
});
