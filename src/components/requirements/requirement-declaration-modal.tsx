import { X, ShieldAlert, Check } from "lucide-react";

interface RequirementDeclarationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAccept?: () => void;
}

export const DECLARATION_TERMS = [
  {
    en: "I confirm that the requirement submitted by me is genuine, valid, and based on an actual business, professional, or personal need. I understand that this platform is intended to connect genuine buyers, customers, businesses, service providers, and potential suppliers.",
    hi: "मैं पुष्टि करता हूँ कि मेरे द्वारा सबमिट की गई आवश्यकता वास्तविक, वैध और एक वास्तविक व्यावसायिक, पेशेवर या व्यक्तिगत आवश्यकता पर आधारित है। मैं समझता हूँ कि यह प्लेटफॉर्म वास्तविक खरीदारों, ग्राहकों, व्यवसायों, सेवा प्रदाताओं और संभावित आपूर्तिकर्ताओं को जोड़ने के लिए है।"
  },
  {
    en: "I declare that I am posting this requirement because I genuinely need the mentioned product, service, material, quotation, business solution, or other requested assistance. My intention is to find a suitable supplier, service provider, vendor, or business partner.",
    hi: "मैं घोषणा करता हूँ कि मैं यह आवश्यकता इसलिए पोस्ट कर रहा हूँ क्योंकि मुझे उल्लिखित उत्पाद, सेवा, सामग्री, कोटेशन, व्यावसायिक समाधान या अन्य सहायता की वास्तव में आवश्यकता है। मेरा उद्देश्य एक उपयुक्त आपूर्तिकर्ता, सेवा प्रदाता, विक्रेता या व्यावसायिक भागीदार ढूंढना है।"
  },
  {
    en: "I understand that submitting fake, misleading, incomplete, fabricated, or intentionally false requirements can waste the valuable time, effort, and resources of the platform administration and other registered users.",
    hi: "मैं समझता हूँ कि फर्जी, भ्रामक, अधूरी, मनगढ़ंत या जानबूझकर गलत आवश्यकताएं सबमिट करने से प्लेटफॉर्म प्रशासन और अन्य पंजीकृत उपयोगकर्ताओं का बहुमूल्य समय, प्रयास और संसाधन बर्बाद हो सकते हैं।"
  },
  {
    en: "I agree that I will not submit any requirement merely to explore the platform, check market prices without genuine purchase intent, collect supplier information, conduct unnecessary market research, test the platform, or understand how the system works without having an actual requirement.",
    hi: "मैं सहमत हूँ कि मैं केवल प्लेटफॉर्म को एक्सप्लोर करने, वास्तविक खरीद इरादे के बिना बाजार भाव जांचने, आपूर्तिकर्ता की जानकारी एकत्र करने, अनावश्यक बाजार अनुसंधान करने, प्लेटफॉर्म का परीक्षण करने या वास्तविक आवश्यकता के बिना सिस्टम कैसे काम करता है यह समझने के लिए कोई आवश्यकता सबमिट नहीं करूंगा।"
  },
  {
    en: "I agree to provide accurate and truthful information while submitting my requirement, including my name, contact details, requirement description, quantity, location, budget (where applicable), and other relevant information requested by the platform.",
    hi: "मैं अपनी आवश्यकता सबमिट करते समय सटीक और सच्ची जानकारी प्रदान करने के लिए सहमत हूँ, जिसमें मेरा नाम, संपर्क विवरण, आवश्यकता विवरण, मात्रा, स्थान, बजट (जहाँ लागू हो), और प्लेटफॉर्म द्वारा अनुरोधित अन्य प्रासंगिक जानकारी शामिल है।"
  },
  {
    en: "I understand that the platform administration reserves the right to review, verify, investigate, or request additional information regarding any submitted requirement whenever necessary. I agree to cooperate with the verification process and provide genuine information or supporting details when requested.",
    hi: "मैं समझता हूँ कि प्लेटफॉर्म प्रशासन आवश्यकता पड़ने पर किसी भी सबमिट की गई आवश्यकता की समीक्षा, सत्यापन, जांच या अतिरिक्त जानकारी का अनुरोध करने का अधिकार सुरक्षित रखता है। मैं सत्यापन प्रक्रिया में सहयोग करने और अनुरोध पर वास्तविक जानकारी या सहायक विवरण प्रदान करने के लिए सहमत हूँ।"
  },
  {
    en: "If my submitted requirement is found to be deliberately fake, fabricated, misleading, submitted without genuine intent, or created for an unauthorised or deceptive purpose, the platform administration shall have the right to contact me and request an explanation.",
    hi: "यदि मेरी सबमिट की गई आवश्यकता जानबूझकर फर्जी, मनगढ़ंत, भ्रामक, वास्तविक इरादे के बिना सबमिट की गई, या किसी अनधिकृत या कपटपूर्ण उद्देश्य के लिए बनाई गई पाई जाती है, तो प्लेटफॉर्म प्रशासन को मुझसे संपर्क करने और स्पष्टीकरण मांगने का अधिकार होगा।"
  },
  {
    en: "If, following a reasonable review and an opportunity for me to explain, the platform administration determines that I have knowingly submitted a false or non-genuine requirement in violation of these terms, I agree that a compensation amount of up to INR 500 (Rupees Five Hundred Only) may become payable to the platform operator towards the administrative effort, verification expenses, operational inconvenience, and resources reasonably spent in handling such a misleading requirement.",
    hi: "यदि उचित समीक्षा और मुझे स्पष्टीकरण का अवसर देने के बाद, प्लेटफॉर्म प्रशासन यह निर्धारित करता है कि मैंने इन शर्तों के उल्लंघन में जानबूझकर कोई गलत या गैर-वास्तविक आवश्यकता सबमिट की है, तो मैं सहमत हूँ कि ऐसी भ्रामक आवश्यकता को संभालने में उचित रूप से खर्च किए गए प्रशासनिक प्रयास, सत्यापन व्यय, परिचालन असुविधा और संसाधनों के लिए प्लेटफॉर्म ऑपरेटर को 500 रुपये (केवल पांच सौ रुपये) तक की मुआवजा राशि देय हो सकती है।"
  },
  {
    en: "I understand that the above compensation is subject to the applicable laws of India, including the provisions relating to reasonable compensation under Section 74 of the Indian Contract Act, 1872. The amount recoverable shall not exceed INR 500 and shall be determined in accordance with applicable law.",
    hi: "मैं समझता हूँ कि उपरोक्त मुआवजा भारतीय अनुबंध अधिनियम, 1872 की धारा 74 के तहत उचित मुआवजे से संबंधित प्रावधानों सहित भारत के लागू कानूनों के अधीन है। वसूली योग्य राशि 500 रुपये से अधिक नहीं होगी और लागू कानून के अनुसार निर्धारित की जाएगी।"
  },
  {
    en: "I understand that an accidental mistake, genuine change in business circumstances, change in purchase plans, temporary unavailability, or inability to proceed with a requirement shall not automatically be treated as a fake requirement. However, I agree to inform the platform if my requirement is cancelled, fulfilled, withdrawn, or no longer active.",
    hi: "मैं समझता हूँ कि कोई आकस्मिक गलती, व्यावसायिक परिस्थितियों में वास्तविक बदलाव, खरीद योजनाओं में बदलाव, अस्थायी अनुपलब्धता, या किसी आवश्यकता के साथ आगे बढ़ने में असमर्थता को स्वचालित रूप से फर्जी आवश्यकता नहीं माना जाएगा। हालाँकि, यदि मेरी आवश्यकता रद्द, पूर्ण, वापस ले ली गई है, या सक्रिय नहीं है, तो मैं प्लेटफॉर्म को सूचित करने के लिए सहमत हूँ।"
  },
  {
    en: "I agree not to submit duplicate requirements, intentionally misleading enquiries, false contact information, or requirements intended to waste the time of suppliers, service providers, vendors, or other platform participants.",
    hi: "मैं डुप्लिकेट आवश्यकताएं, जानबूझकर भ्रामक पूछताछ, गलत संपर्क जानकारी, या आपूर्तिकर्ताओं, सेवा प्रदाताओं, विक्रेताओं, या अन्य प्रतिभागियों का समय बर्बाद करने के इरादे से आवश्यकताएं सबमिट न करने के लिए सहमत हूँ।"
  },
  {
    en: "I understand that the platform administration reserves the right to reject, suspend, hide, or remove any requirement that violates these terms and conditions or is suspected of being fraudulent, misleading, abusive, or submitted for an unauthorised purpose.",
    hi: "मैं समझता हूँ कि प्लेटफॉर्म प्रशासन किसी भी ऐसी आवश्यकता को अस्वीकार, निलंबित, छिपाने या हटाने का अधिकार सुरक्षित रखता है जो इन नियमों और शर्तों का उल्लंघन करती है या जिसके धोखाधड़ी, भ्रामक, अपमानजनक, या अनधिकृत उद्देश्य के लिए सबमिट किए जाने का संदेह है।"
  },
  {
    en: "I acknowledge that repeated violations, misuse of the requirement posting facility, or failure to cooperate with reasonable verification requests may result in temporary or permanent restriction of my account or access to the requirement posting facility, subject to the platform's applicable policies.",
    hi: "मैं स्वीकार करता हूँ कि बार-बार उल्लंघन, आवश्यकता पोस्टिंग सुविधा का दुरुपयोग, या उचित सत्यापन अनुरोधों में सहयोग करने में विफलता के परिणामस्वरूप प्लेटफॉर्म की लागू नीतियों के अधीन, मेरे खाते या आवश्यकता पोस्टिंग सुविधा तक मेरी पहुंच पर अस्थायी या स्थायी प्रतिबंध लगाया जा सकता है।"
  },
  {
    en: "I understand that the platform acts as a connecting medium between individuals, businesses, suppliers, vendors, and service providers. The responsibility for providing genuine and accurate requirement information rests with the person or organisation submitting the requirement.",
    hi: "मैं समझता हूँ कि यह प्लेटफॉर्म व्यक्तियों, व्यवसायों, आपूर्तिकर्ताओं, विक्रेताओं और सेवा प्रदाताओं के बीच एक संपर्क माध्यम के रूप में कार्य करता है। वास्तविक और सटीक आवश्यकता जानकारी प्रदान करने की जिम्मेदारी आवश्यकता सबमिट करने वाले व्यक्ति या संगठन की है।"
  },
  {
    en: "I confirm that I have carefully read and understood these terms and conditions. I voluntarily agree to comply with all the above provisions before submitting my requirement.",
    hi: "मैं पुष्टि करता हूँ कि मैंने इन नियमों और शर्तों को ध्यानपूर्वक पढ़ और समझ लिया है। मैं अपनी आवश्यकता सबमिट करने से पहले उपरोक्त सभी प्रावधानों का पालन करने के लिए स्वेच्छा से सहमत हूँ।"
  },
  {
    en: "By selecting the checkbox and proceeding with the requirement submission, I acknowledge that I have read, understood, and accepted this declaration and agree to be bound by these terms and conditions.",
    hi: "चेकबॉक्स का चयन करके और आवश्यकता सबमिशन के साथ आगे बढ़कर, मैं स्वीकार करता हूँ कि मैंने इस घोषणा को पढ़, समझ और स्वीकार कर लिया है और इन नियमों और शर्तों से बंधे रहने के लिए सहमत हूँ।"
  }
];

export function RequirementDeclarationModal({ isOpen, onClose, onAccept }: RequirementDeclarationModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="relative w-full max-w-3xl max-h-[90vh] flex flex-col rounded-3xl border border-border bg-card text-card-foreground shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-border/80 px-6 py-5 bg-gradient-to-r from-secondary/50 via-secondary/20 to-secondary/50">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-600 border border-amber-500/20">
              <ShieldAlert className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-base sm:text-xl font-black text-foreground tracking-tight leading-snug">
                Requirement Posting Declaration & Terms and Conditions
              </h2>
              <p className="text-xs font-semibold text-primary mt-0.5">
                आवश्यकता पोस्टिंग घोषणा एवं नियम व शर्तें
              </p>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                Official terms for posting industrial inquiries on Surat Support &bull; आधिकारिक नियम एवं शर्तें
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Terms Content */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-6 space-y-5 text-sm text-foreground/90 leading-relaxed">
          
          <div className="rounded-2xl border border-primary/25 bg-primary/5 p-4 space-y-1">
            <p className="text-xs sm:text-sm font-bold text-primary">
              By submitting a requirement on this platform, I hereby confirm and agree to the following terms and conditions:
            </p>
            <p className="text-xs text-muted-foreground font-medium">
              इस प्लेटफॉर्म पर अपनी आवश्यकता सबमिट करके, मैं निम्नलिखित नियमों और शर्तों की पुष्टि करता हूँ और उनसे सहमत होता हूँ:
            </p>
          </div>

          <div className="space-y-3.5">
            {DECLARATION_TERMS.map((term, idx) => (
              <div 
                key={idx} 
                className="flex items-start gap-3 rounded-2xl border border-border/70 bg-secondary/15 p-4 transition-colors hover:bg-secondary/30"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary font-bold text-xs mt-0.5">
                  {idx + 1}
                </span>
                <div className="flex-1 space-y-1.5 text-xs sm:text-[13px] leading-relaxed">
                  <p className="font-semibold text-foreground/95">
                    {term.en}
                  </p>
                  <p className="text-muted-foreground text-[12px] leading-normal pt-0.5 border-t border-border/40">
                    {term.hi}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Final Solemn Confirmation */}
          <div className="rounded-2xl border border-emerald-500/35 bg-emerald-500/5 p-4.5 space-y-1 text-emerald-800 dark:text-emerald-300">
            <p className="text-xs sm:text-sm font-bold flex items-start gap-2">
              <span className="text-emerald-600 font-black">✓</span>
              <span>I hereby confirm that the requirement submitted by me is genuine and that I am submitting it with an actual intention to fulfil my stated business, professional, or personal requirement.</span>
            </p>
            <p className="text-xs text-emerald-700/80 dark:text-emerald-400/80 pl-5">
              मैं पुष्टि करता हूँ कि मेरे द्वारा सबमिट की गई आवश्यकता वास्तविक है और मैं इसे अपनी व्यावसायिक, पेशेवर या व्यक्तिगत आवश्यकता को पूरा करने के वास्तविक इरादे से सबमिट कर रहा हूँ।
            </p>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-border px-6 py-4 bg-secondary/20">
          <div>
            <p className="text-xs font-semibold text-foreground text-center sm:text-left">
              Total 16 binding declarations under Indian Contract Act, 1872
            </p>
            <p className="text-[11px] text-muted-foreground text-center sm:text-left">
              भारतीय अनुबंध अधिनियम, 1872 के अंतर्गत 16 बाध्यकारी घोषणाएं
            </p>
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl border border-border bg-card hover:bg-secondary transition-colors cursor-pointer"
            >
              Close / बंद करें
            </button>
            {onAccept && (
              <button
                type="button"
                onClick={() => {
                  onAccept();
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 px-5 py-2 text-xs sm:text-sm font-bold rounded-xl bg-primary text-primary-foreground hover:opacity-95 shadow-md transition-all active:scale-95 cursor-pointer"
              >
                <Check className="h-4 w-4" />
                <span>I Understand & Agree / मैं सहमत हूँ</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
