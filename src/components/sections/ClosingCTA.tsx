import { ArrowUpRight, Heart } from 'lucide-react';

export function ClosingCTA() {
  return (
    <section className="closing-section" id="mulai-berlangganan" aria-labelledby="closing-heading">
      <div className="container closing-layout">
        <div className="closing-copy">
          <h2 id="closing-heading">Nggak perlu bingung lagi untuk <em>berlangganan di MakanHati!</em></h2>
          <p>Daftar dulu, pilihan paketnya bisa kamu diskusikan dengan tim kami saat konfirmasi.</p>
        </div>
        <div className="closing-action">
          <Heart className="closing-heart" aria-hidden="true" strokeWidth={1.3} />
          <a className="btn btn-primary" href="#pesan">Yuk Mulai Berlangganan<ArrowUpRight className="cta-icon" aria-hidden="true" /></a>
          <p>Segera hadir di Kuningan.</p>
        </div>
      </div>
    </section>
  );
}
