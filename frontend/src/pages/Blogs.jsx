import React from "react";

export default function Blogs() {
  // Fallback image for failed loads
  const FALLBACK_IMG =
    "https://images.unsplash.com/photo-1502741338009-cac2772e18bc?q=80&w=1600&auto=format&fit=crop";

  const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:5002";
  console.log(API_BASE);

  const blogData = [
    {
      title: "How Apples Are Grown",
      date: "October 01, 2024",
      excerpt:
        "Have you ever wondered where those perfectly shaped apples we all love come from? Yes, they grow on trees — and here's exactly what happens: Farmers buy young nursery trees and plant them in their orchards. Over the next few years, these trees are carefully nurtured with proper watering, fertilization, and pruning. Once mature, they produce blossoms in spring which get pollinated by bees. The tiny apples that form grow throughout the summer, ripening to perfection by harvest time in the fall…",
      img: `${API_BASE}/data/Blog_images/88p99v6xql0u.jpg`,
      link: "https://www.onapples.com/blogs/how-apples-are-grown",
    },
    {
      title: "What to Look for When You're Choosing Apple Juice",
      date: "April 05, 2024",
      excerpt:
        "When shopping for apple juice, labels can be confusing. The first thing to check is whether it's truly 'juice' or if it's actually apple cider. Pure apple juice is made from pressed apples without fermentation. Look for brands that list '100% apple juice' and avoid those with added sugars or preservatives. Fresh-pressed juice from local orchards often contains the most nutrients and natural flavor. If you're choosing between clear and cloudy juice, cloudy versions typically retain more fiber and pectin…",
      img: `${API_BASE}/data/Blog_images/715lpH2sma89N55KRYU93K04w0DMlyHl.jpg`,
      link: "https://www.onapples.com/blogs/what-to-look-for-when-choosing-apple-juice",
    },
    {
      title: "Club Varieties Explained",
      date: "November 08, 2021",
      excerpt:
        "Club varieties are exclusive apple cultivars that are grown and marketed under strict licensing agreements. Unlike traditional varieties that any grower can plant, club varieties are controlled by a limited number of growers and marketed under a specific brand name. Popular examples include Honeycrisp, Jazz, and Pink Lady. These varieties are carefully managed to maintain quality standards and brand consistency. The club system helps protect the variety's integrity while allowing growers to differentiate their products in a competitive market…",
      img: `${API_BASE}/data/Blog_images/cxm23K63RGM56QtVZ4Q2yqhQ46SGuBrd.jpg`,
      link: "https://www.onapples.com/blogs/club-varieties-explained",
    },
    {
      title: "The Ontario Apple Industry At A Glance",
      date: "September 16, 2021",
      excerpt:
        "Ontario's apple industry is one of the largest and most diverse in Canada, producing over 100 different varieties across thousands of acres. The province's unique climate and fertile soil make it ideal for apple growing. Major production areas include the Georgian Bay region, the Niagara Peninsula, and parts of Eastern Ontario. Ontario growers harvest approximately 40 million pounds of apples annually, supplying both fresh markets and processing facilities. The industry employs thousands of people and contributes significantly to the provincial agricultural economy…",
      img: `${API_BASE}/data/Blog_images/49UZ00tDfi78MDxvR7nKy5otySSI1rOq.jpg`,
      link: "https://www.onapples.com/blogs/the-ontario-apple-industry-at-a-glance",
    },
    {
      title: "How Apple Growing in Ontario Has Changed",
      date: "September 01, 2021",
      excerpt:
        "Ontario's apple industry has evolved dramatically over the past few decades. Modern orchards now feature high-density planting systems with advanced trellising that maximize production per acre. Growers have adopted integrated pest management practices that reduce pesticide use while maintaining crop quality. New varieties developed specifically for Ontario's climate are being introduced regularly, offering consumers more choices. Technology plays an increasing role, from sophisticated irrigation systems to precision spraying equipment. These changes help growers remain competitive while meeting higher quality and sustainability standards…",
      img: `${API_BASE}/data/Blog_images/gw6131ADly4i.jpg`,
      link: "https://www.onapples.com/blogs/how-apple-growing-in-ontario-has-changed",
    },
    {
      title: "COVID-19 and Apple Growing",
      date: "April 30, 2021",
      excerpt:
        "The COVID-19 pandemic created unprecedented challenges for Ontario's apple growers. Social distancing requirements made it difficult to hire and manage seasonal workers, who are essential during harvest season. Supply chain disruptions affected everything from packaging materials to transportation. Many growers had to quickly adapt their operations to comply with public health guidelines. Despite these challenges, the industry demonstrated remarkable resilience. Growers found innovative ways to continue operations safely, such as implementing strict sanitation protocols and adjusting harvest schedules to manage smaller crew sizes…",
      img: `${API_BASE}/data/Blog_images/6cL6xR487s0B.jpg`,
      link: "https://www.onapples.com/blogs/covid-19-and-apple-growing",
    },
  ];

  return (
    <div
      style={{
        minHeight: "100vh",
        padding: "40px 0",
        background: "#ffe6e6",
      }}
    >
      <div style={{ maxWidth: "1280px", margin: "0 auto", padding: "0 16px" }}>
        {/* Header */}
        <h1
          style={{
            fontSize: "32px",
            fontWeight: "600",
            textAlign: "center",
            color: "#1e293b",
            marginBottom: "40px",
          }}
        >
          Blogs About Apples
        </h1>

        {/* Blog Grid */}
        <div
          style={{
            display: "grid",
            gap: "32px",
            gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
          }}
        >
          {blogData.map((blog, index) => (
            <div
              key={index}
              style={{
                backgroundColor: "#fff",
                borderRadius: "12px",
                boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
                border: "1px solid #eaeaea",
                display: "flex",
                flexDirection: "column",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.12)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = "0 1px 3px rgba(0,0,0,0.05)";
              }}
            >
              {/* Top image with inner white margin effect */}
              <a
                href={blog.link}
                target="_blank"
                rel="noopener noreferrer"
                style={{ display: "block" }}
              >
                <div style={{ padding: "16px" }}>
                  <div style={{ borderRadius: "6px", overflow: "hidden" }}>
                    <img
                      src={blog.img || FALLBACK_IMG}
                      onError={(e) => {
                        if (e.currentTarget.src !== FALLBACK_IMG) e.currentTarget.src = FALLBACK_IMG;
                      }}
                      alt={blog.title}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      style={{
                        width: "100%",
                        height: "192px",
                        objectFit: "cover",
                      }}
                    />
                  </div>
                </div>
              </a>

              {/* Body */}
              <div style={{ paddingLeft: "24px", paddingRight: "24px", paddingBottom: "20px" }}>
                <h2
                  style={{
                    fontSize: "18px",
                    fontWeight: "600",
                    color: "#1e293b",
                    lineHeight: "1.4",
                    margin: "0 0 4px 0",
                  }}
                >
                  {blog.title}
                </h2>
                <p
                  style={{
                    fontSize: "14px",
                    color: "#64748b",
                    fontStyle: "italic",
                    margin: "0 0 12px 0",
                  }}
                >
                  {blog.date}
                </p>
                <p
                  style={{
                    fontSize: "15px",
                    color: "#475569",
                    lineHeight: "1.6",
                    margin: "0 0 16px 0",
                  }}
                >
                  {blog.excerpt}
                </p>

                {/* read more (red + small square) */}
                <a
                  href={blog.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "8px",
                    color: "#dc2626",
                    fontWeight: "500",
                    fontSize: "14px",
                    textDecoration: "none",
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.color = "#991b1b";
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.color = "#dc2626";
                  }}
                >
                  read more
                  <span
                    aria-hidden="true"
                    style={{
                      display: "inline-block",
                      width: "10px",
                      height: "10px",
                      borderRadius: "2px",
                      backgroundColor: "#e11d48",
                    }}
                  />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
