export default function Footer() {
  return (
    <footer style={{ marginTop: 40, background: "#f7f7f7", padding: "24px 0" }}>
      <div className="container" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
        <div>
          <h3 style={{ marginBottom: 8 }}>Location:</h3>
          <iframe
            title="store-map"
            width="100%"
            height="280"
            style={{ border: 0, borderRadius: 12 }}
            loading="lazy"
            allowFullScreen
            referrerPolicy="no-referrer-when-downgrade"
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3773.8366169731595!2d72.831953!3d18.952285!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3be7d1fb06c7eec9%3A0x5d017b7e256e8d39!2s18%C2%B057'08.2%22N%2072%C2%B049'55.0%22E!5e0!3m2!1sen!2sin!4v1700000000000">
          </iframe>
        </div>

        <div>
          <h3 style={{ marginBottom: 8 }}>Office Location:</h3>
          <div>#51, 2nd Floor<br/>Krishna Niwas<br/>Dhanji Street<br/>Mumbai 400 002</div>
          <div style={{ marginTop: 12 }}>
            <div><b>Tel:</b> (022) 6183 3366</div>
            <div><b>Phone:</b> 9819583595 / 9320083595</div>
            <div><b>Email:</b> gkjewels2000@gmail.com</div>
            <div><b>Website:</b> www.gurkrupajewellers.com</div>
          </div>
        </div>
      </div>
      <div style={{ textAlign: "center", paddingTop: 16, opacity: .6 }}>
        © {new Date().getFullYear()} GURUKRUPA JEWELLERS
      </div>
    </footer>
  );
}
