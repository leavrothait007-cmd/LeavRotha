const VideoSection = () => {
  return (
    <div className="w-full py-6"> {/* កាត់បន្ថយ padding បន្តិចដើម្បីកុំឱ្យវាធំពេក */}
      <div className="container mx-auto">
        <h2 className="text-xl font-bold mb-4 text-center">ព័ត៌មានក្រុមហ៊ុន</h2>
        <div className="aspect-video rounded-xl overflow-hidden shadow-lg">
          <iframe 
            width="100%" 
            height="100%" 
            // ប្រើ Link ទម្រង់ embed នេះ៖
            src="https://www.youtube.com/embed/NxdhJ5CFg18" 
            title="YouTube video player" 
            frameBorder="0" 
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
            allowFullScreen
          ></iframe>
        </div>
      </div>
    </div>
  );
};

export default VideoSection;