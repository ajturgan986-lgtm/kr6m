export function Home() {
  return (
    <div className="page home-page">
      <section className="home-hero">
        <div className="home-hero__content">
          <div className="home-hero__pill">
             Онлайн-магазин в современном стиле
          </div>
          <h1>Покупайте быстро, удобно и с удовольствием</h1>
          <p>
            Переходите в каталог, подбирайте товары и оформляйте заказ в один
            клик.
          </p>
        </div>

        <div className="home-hero__visual">
          <img
            src="https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80"
            alt="Современный магазин"
          />
          <div className="home-hero__visual-card">
            <strong>Новый интерфейс</strong>
            <div>
              Удобная навигация, красивые карточки и быстрый доступ к корзине.
            </div>
          </div>
        </div>
      </section>

      <section className="home-feature-grid">
        <div className="home-feature-card">
          <h3>Быстрый поиск</h3>
          <p>Найдите нужный товар за считанные секунды.</p>
        </div>
        <div className="home-feature-card">
          <h3>Чистый дизайн</h3>
          <p>
            Современный интерфейс с мягкими оттенками и аккуратными блоками.
          </p>
        </div>
        <div className="home-feature-card">
          <h3>Удобная корзина</h3>
          <p>
            Следите за выбранными товарами и оформляйте заказ без лишних
            действий.
          </p>
        </div>
      </section>
    </div>
  );
}
