import React, { useState, useEffect } from 'react';
import { Twitter, RefreshCw, MessageSquare, AlertTriangle, Terminal, ChevronRight, CheckCircle, XCircle, Trophy, Search, Zap, Link as LinkIcon, ExternalLink, ShieldCheck, Lock } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { collection, addDoc, updateDoc, doc, query, orderBy, onSnapshot, serverTimestamp } from 'firebase/firestore';

// ==========================================
// BACKEND DATA FEED (Replace these with your actual posts)
// ==========================================

const defaultShortTweets = [
  "So I’ve seen a lot of things coming down the crypto pipeline in the last couple weeks, but this one actually caught my eye.\n\nThink about it—you want to buy a couple things you think are going to shoot up, but the market’s been brutal.\n\nDo you risk it all on one pick?\n\n@AmplifiedBot\nhttps://x.com/AmplifiedBot/status/2039342641754640788",
  "I found something cool coming out in the next couple days.\n\nThe best part? You risk a little, but your gains are outsized compared to your losses.\n\nIt’s called Amplified Bot—they let you amplify position size without amplifying losses.\n\n@AmplifiedBot\nhttps://x.com/AmplifiedBot/status/2039342641754640788",
  "Here’s the idea:\n\nYou put 0.2 Solana in a trade, add 5x amplification, and if it goes up 10%, you get 1 Solana back.\n\nIf it loses, the max you lose is just your 0.2. You can even close the trade early.\n\nThis is the kind of risk/reward we need.\n\n@AmplifiedBot\nhttps://x.com/AmplifiedBot/status/2039342641754640788",
  "Usually, new crypto tools look slick but end up screwing the community.\n\nAmplified is different.\n\nIt amplifies your gains while keeping downside capped.\n\nIt changes how people approach trades without leaving them exposed.\n\n@AmplifiedBot\nhttps://x.com/AmplifiedBot/status/2039342641754640788",
  "Here’s what I like about Amplified:\n\nYou know exactly how much you’re risking, and the upside is potentially huge.\n\nYou’re not gambling blindly—your max loss is clear.\n\nSimple concept, but it actually changes your trading mindset.\n\n@AmplifiedBot\nhttps://x.com/AmplifiedBot/status/2039342641754640788",
  "Quick heads up—small project alert.\n\nTraders usually don’t lack ideas, they lack capital.\n\nAmplified Bot lets you put more weight into trades you believe in without increasing your risk.\n\nSmart, clean, and ready to go.\n\n@AmplifiedBot\nhttps://x.com/AmplifiedBot/status/2039342641754640788",
  "Community’s already awesome.\n\nThe founders have a track record—careful, precise, and deeply connected with their community.\n\nEvery project they launch has thought behind it.\n\nAmplified Bot amplifies your position size while keeping downside fixed.\n\n@AmplifiedBot\nhttps://x.com/AmplifiedBot/status/2039342641754640788",
  "Imagine 5x the size of your trade but only risking what you planned.\n\nUpside can be huge, downside capped.\n\nNo one likes losing, but this is the type of tool that makes the loss predictable.\n\nBacking them for the launch tomorrow.\n\n@AmplifiedBot\nhttps://x.com/AmplifiedBot/status/2039342641754640788",
  "New product launching tomorrow: Amplified Bot.\n\nAmplify your position size, keep your downside fixed.\n\nYou put in a bit more for a trade, get amplified gains, still limited risk.\n\nToken launch tomorrow—this one could fly.\n\n@AmplifiedBot\nhttps://x.com/AmplifiedBot/status/2039342641754640788",
  "Want to watch something tomorrow?\n\nAmplified Bot.\n\nGives a little more upside while keeping downside capped.\n\nWe all need this after recent market losses—earn extra without risking the whole pot.\n\n@AmplifiedBot\nhttps://x.com/AmplifiedBot/status/2039342641754640788",
  "Bitcoin’s turning green, Solana could pop.\n\nAmplified Bot launching tomorrow—right idea, great community, experienced founders.\n\nTagline: amplifying position size while keeping downside fixed.\n\nChanges how people approach trades entirely.\n\n@AmplifiedBot\nhttps://x.com/AmplifiedBot/status/2039342641754640788",
  "Pick for the next couple days: Amplified Bot.\n\nIncrease trade size for positions you believe in without risking more than a fixed amount.\n\nSmart in these uncertain times—wallets are tight, risk is controlled.\n\nSolana could be huge—don’t sleep on this.\n\n@AmplifiedBot\nhttps://x.com/AmplifiedBot/status/2039342641754640788",
  "Bitcoin’s green, Solana bigger.\n\nThis isn’t some gamble—I know the team. Solid founders, obsessed community.\n\nAmplify trades while limiting downside risk.\n\nYou increase exposure without putting down more collateral.\n\nExact risk, bigger upside.\n\n@AmplifiedBot\nhttps://x.com/AmplifiedBot/status/2039342641754640788",
  "Amplified Trading is hot.\n\nTrade tokens on Solana and get up to 10x gains for same price movement that usually returns 2x.\n\nBest part—you’re limiting potential loss.\n\nLeverage without overexposure. Token launching tomorrow.\n\n@AmplifiedBot\nhttps://x.com/AmplifiedBot/status/2039342641754640788",
  "How it works:\n\nPut 0.2 Solana, they add 0.8. Amplified trade.\n\nWin big, lose fixed.\n\nTeam is solid, concept is amazing—amplified potential without over-risking.\n\nThis could change trading in this market.\n\n@AmplifiedBot\nhttps://x.com/AmplifiedBot/status/2039342641754640788",
  "I’m sick of Telegram trading bots that waste your money.\n\nAmplified Bot is different—amplification while reducing risk.\n\nExact exposure, controlled downside, potential for huge gains.\n\nFinally, a tool that actually helps you trade smart.\n\n@AmplifiedBot\nhttps://x.com/AmplifiedBot/status/2039342641754640788",
  "If market turns green, risk a little while controlling the max loss.\n\nAmplified Bot gives you possible 10x gain while keeping your downside known.\n\nTeam is awesome, community growing fast.\n\nLast project blew up—these founders are next level.\n\n@AmplifiedBot\nhttps://x.com/AmplifiedBot/status/2039342641754640788",
  "Amplified Bot—amplify your trades without guessing your max loss.\n\nUpside potential huge, risk predictable.\n\nThis is the kind of product we’ve needed for a long time.\n\nLaunch is tomorrow—keep an eye.\n\n@AmplifiedBot\nhttps://x.com/AmplifiedBot/status/2039342641754640788",
  "Smart traders know—ideas matter, capital matters more.\n\nAmplified Bot lets you magnify capital impact without adding risk.\n\n5x exposure, fixed loss.\n\nSimple, elegant, effective.\n\n@AmplifiedBot\nhttps://x.com/AmplifiedBot/status/2039342641754640788",
  "Token launch tomorrow.\n\nAmplified Bot could be one of the fastest-growing projects this quarter.\n\nExperienced founders, obsessed community, smart system—capped downside, amplified gains.\n\nDon’t sleep on this one.\n\n@AmplifiedBot\nhttps://x.com/AmplifiedBot/status/2039342641754640788"
];

const defaultLongPosts = [
  "So I’ve seen a lot of things coming down the crypto pipeline in the last couple of weeks, but this one actually caught my eye for a reason. Think about it, you want to actually try to buy a couple things you think the market’s going to shoot up.\n\nBut you’ve lost so much in the last couple of weeks, last couple months, as the market hasn’t been good. What do you do?\n\nDo you pick just a couple things? What if you have bad luck again and pick the wrong one that drains the rest of your cash?\n\nSo I found something pretty cool that’s coming out in the next couple days. And the best part is I didn’t realize this until I kept reading their tweets, you risk a little bit.\n\nBut the thing is, your gains are outsized by your losses. What they let you do is amplify your position size. That’s a cool name for this too, Amplified Bot. So they let you amplify your position sizes.\n\nBut you don’t exactly have to amplify your losses. That is fixed. So that’s pretty cool.\n\nSo what you do is, for example, if you want to bet 0.2 Solana and you put a 5x amplification on it, if you win, if it goes up 10%, you get back one Solana.\n\nWhereas if you lose, the maximum amount that can go down is just the 0.2 that you bet, and that doesn’t mean you can’t even close the trade early.\n\nThis is definitely something we should keep an eye on. I think this product’s gonna be hot, and these guys are going to come out real quick.\n\n@AmplifiedBot\nhttps://x.com/AmplifiedBot/status/2039342641754640788",
  "Okay, so I’ve been in this space for a while, and usually I see any new product that comes out for crypto has got some slick way of presenting a nice product that ends up being really negative for the actual community.\n\nLike, it’s very easy to lose your cash, or you don’t see the whole truth of what you’re doing.\n\nAnd it’s very rare to see something that amplifies your gains, something that amplifies what you’re doing in the space.\n\nAnd you guessed it, it’s called Amplified.\n\nSo the tagline that they keep saying, which I really like a lot, is amplifying position size while keeping the downside fixed is a simple concept, but it actually changes how people approach trades entirely. And they’re right.\n\nThis lets you increase the potential gains, but the whole time you’re actually still capping how much you’re going to lose.\n\nAnd that’s great because you don’t leave yourself wide open for a major loss. You know how much you’re going into the trade with, and while your upside has the ability to be amplified levels beyond what you bet, you’re still only going to be risking a maximum of what you put into that amplified trade.\n\nI like it. I’ll be watching this one.\n\n@AmplifiedBot\nhttps://x.com/AmplifiedBot/status/2039342641754640788",
  "Hey guys, I just have a quick up and coming project that I think you guys should check out. They’re not reinventing the wheel, but they’re solving a real problem.\n\nAnd I like their sales pitch. A lot of traders don’t lack ideas, they lack the capital for those ideas to matter.\n\nThat’s good, right? And it’s true.\n\nAnd here’s what they also do. They amplify your capital without amplifying your risk.\n\nSo imagine being able to put a little bit more weight into that trade that you think is going to be really good, without having to increase the amount that you’re risking. Smart. Take a look.\n\nYou’ve been amplified.\n\nAmplified Bot. I think this is gonna be hot, especially with the market green in the next couple days. These guys have the right idea.\n\n@AmplifiedBot\nhttps://x.com/AmplifiedBot/status/2039342641754640788",
  "And the community is already awesome. The two guys running the show, I’ve seen them already launch projects, and their community is obsessed with them.\n\nThey are painstakingly careful with how they go about their projects. They deeply care about their community.\n\nAnd any project that they take on has so much thought and care behind it.\n\nWhat are they doing this time? It’s called Amplified Bot.\n\nIt allows you to amplify your position size while keeping the downside fixed. It seems simple enough, right?\n\nBut imagine being able to 5x the amount that you’re putting into your trade while still limiting how much you’re going to potentially lose.\n\nNow, no one wants to lose, but if you’re going to, wouldn’t it be nice to know exactly how much you’re losing while having an almost unlimited upside possibility?\n\nCheck them out.\n\nI will definitely be backing these guys for their launch tomorrow.\n\n@AmplifiedBot\nhttps://x.com/AmplifiedBot/status/2039342641754640788",
  "Guys, guys, guys, new product, new idea launching tomorrow. Amplified Bot.\n\nAmplifying your position size while keeping the downside fixed. I love it.\n\nHere’s what they let you do. Say you want to put down a little bit more into a trade, amplify it.\n\nYou use their bot and system to amplify the amount that you put into a trade, and it’ll increase by a small and reasonable amount how much you can gain, while still limiting your downside.\n\nThat’s pretty badass.\n\nThey’re launching their token tomorrow. I think this one’s gonna fly.\n\n@AmplifiedBot\nhttps://x.com/AmplifiedBot/status/2039342641754640788",
  "Want something to watch for tomorrow? Amplified Bot.\n\nWhat do these guys do? They give you a little bit more upside while still limiting your downside.\n\nThat’s something we need in this space. We’ve all lost a ton.\n\nIt would be great to be able to earn a couple extra bucks without having to splurge and potentially risk the whole pot.\n\nToken’s coming tomorrow. I suggest you guys try out the bot today and see if you can get in on the token tomorrow.\n\n@AmplifiedBot\nhttps://x.com/AmplifiedBot/status/2039342641754640788",
  "So with Bitcoin turning around briefly, we’re gonna have a green couple days.\n\nI’ve got a project that you guys should keep an eye on. They’re gonna be launching tomorrow. They’ve got the right idea, the community’s awesome, and you could not get two better founders.\n\nI’ve already watched them launch a project last year. The community is obsessed with them.\n\nTheir care, their attention to detail, and how much they care about their community and product is phenomenal.\n\nHere’s the tagline for the product. Amplifying position size while keeping your downside fixed is a simple concept, but it actually changes how people approach trades entirely.\n\nTake a look.\n\n@AmplifiedBot\nhttps://x.com/AmplifiedBot/status/2039342641754640788",
  "If you guys want a pick for the next couple days, Amplified Bot is where it’s at.\n\nAmplified is going to actually change the potential upside for some of those trades that you really believe in without having to risk too much.\n\nYou can amplify the size of your trade without risking more than a fixed amount.\n\nThat’s pretty smart in these uncertain times, and it’s definitely helpful when everybody’s wallets are a little bit short.\n\nCheck it out. Solana is about to pop, and this is gonna be one of the best ones out there.\n\n@AmplifiedBot\nhttps://x.com/AmplifiedBot/status/2039342641754640788",
  "Hey, hey, hey, hey, hey guys, Bitcoin’s green, Solana is gonna be even bigger.\n\nYou know you want to get in on some of the hot tokens right now. I’ve got a pick that I think is going to be solid, and this isn’t some gamble.\n\nThis isn’t something risky. I know this team. They are solid.\n\nI’ve seen them launch projects before, and their community is obsessed. They put out quality work.\n\nNow you’ve got a quality team with a community coming from another project. This community already blew up in a couple days.\n\nAnd I know they’re going to be hot.\n\nI love the tagline. Amplify your trades while limiting your downside risk.\n\nThey let you increase the amount that you’re putting into a trade that you believe in without actually having to put down a lot more collateral.\n\nSo you know exactly how much you’re going to lose.\n\nIn this market, things are uncertain. It’s nice to have one thing that’s certain, exactly how much you’re putting at risk.\n\nAnd it’s great to have that additional upside there for you.\n\nCheck it out, guys.\n\n@AmplifiedBot\nhttps://x.com/AmplifiedBot/status/2039342641754640788",
  "Alright, this one’s gonna be hot. Amplified Trading.\n\nSo what is Amplified? This is directly from their tweet. Amplified is the first tool that allows you to instantly trade tokens on Solana and gain up to 10x gains for the same price movement that would usually return 2x.\n\nThat’s pretty cool, right?\n\nBut the best part is you’re limiting how much you are going to potentially lose.\n\nSo you get that leveraged trade, you get that potential upside, but you’re not risking more than you want to.\n\nThey’re launching a token tomorrow. I think you should keep an eye on it.\n\nI’ve never seen a community grow this fast.\n\n@AmplifiedBot\nhttps://x.com/AmplifiedBot/status/2039342641754640788",
  "Okay, so how does it work?\n\nYou put down 0.2 Solana, and they put down 0.8 Solana for you.\n\nSo you’re amplifying your trade, and all you’re risking is 0.2.\n\nHow does that work? Amazingly.\n\nThis team is solid, the concept is amazing, and the ability to amplify your trade potential. When you win, you win big.\n\nWhen you lose, it’s fixed.\n\nThat is an amazing concept in this market.\n\n@AmplifiedBot\nhttps://x.com/AmplifiedBot/status/2039342641754640788",
  "I’m sick of a million Telegram trading bots, sniper bots, and tools that do nothing but just waste your money faster.\n\nEvery single one of these, the faster the snipes, the faster you lose your cash, and the quicker your wallet goes to zero.\n\nFinally, one that actually lets you focus on reducing risk.\n\nHilariously, it’s still called Amplified Bot, but it’s amplification while reducing risk.\n\nThat’s what we need right now.\n\nIf the market starts to turn green and you want to risk a little bit more, why not do it while having a controlled amount of risk?\n\nThat’s how you know exactly what’s going out the door while having a possible 10x gain on the other side of that trade.\n\nThe team is awesome. The community is growing quickly.\n\nI think you should definitely keep an eye on these two founders. Their last project was awesome, and they are growing quickly.\n\n@AmplifiedBot\nhttps://x.com/AmplifiedBot/status/2039342641754640788"
];

export default function RaidPage({ isAdmin }: { isAdmin: boolean }) {
  const [currentText, setCurrentText] = useState("");
  const [postType, setPostType] = useState<string | null>(null); // 'short' or 'long'

  // --- NEW STATE FOR PROVING GROUND ---
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [inputUrl, setInputUrl] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  
  // Load submissions
  useEffect(() => {
    if (!db) return;
    const q = query(collection(db, 'submissions'), orderBy('timestamp', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setSubmissions(data);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'submissions');
    });
    return () => unsubscribe();
  }, []);

  // Helper: Extract username from URL
  const extractUsername = (url: string) => {
    try {
      const match = url.match(/x\.com\/([^/]+)\/status/);
      return match ? match[1] : 'unknown';
    } catch { return 'unknown'; }
  };

  // --- NEW LOGIC FOR PROVING GROUND ---
  const handleSubmitProof = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputUrl.trim() || !db) return;
    
    const username = extractUsername(inputUrl);
    
    try {
      await addDoc(collection(db, 'submissions'), {
        username,
        tweetUrl: inputUrl.trim(),
        status: 'pending',
        timestamp: serverTimestamp()
      });
      setInputUrl("");
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'submissions');
    }
  };

  const moderateSubmission = async (id: string, newStatus: string) => {
    if (!isAdmin || !db) return;
    const docRef = doc(db, 'submissions', id);
    try {
      await updateDoc(docRef, { status: newStatus });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `submissions/${id}`);
    }
  };

  // Calculate Leaderboard (10 pts per passed tweet)
  const leaderboardData: Record<string, number> = submissions
    .filter(sub => sub.status === 'passed')
    .reduce((acc, curr) => {
      acc[curr.username] = (acc[curr.username] || 0) + 10;
      return acc;
    }, {} as Record<string, number>);
  
  const sortedLeaderboard = Object.entries(leaderboardData)
    .map(([username, score]) => ({ username, score }))
    .sort((a, b) => b.score - a.score);

  const filteredSubmissions = submissions
    .filter(sub => sub.username.toLowerCase().includes(searchQuery.toLowerCase()))
    .sort((a, b) => (b.timestamp?.seconds || 0) - (a.timestamp?.seconds || 0));

  // Pick a random post based on the requested type
  const generateRandomPost = (type: string) => {
    const list = type === 'short' ? defaultShortTweets : defaultLongPosts;
    const randomIndex = Math.floor(Math.random() * list.length);
    setCurrentText(list[randomIndex]);
    setPostType(type);
  };

  // Handle the text area changes if the user wants to edit
  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setCurrentText(e.target.value);
  };

  // Open standard Twitter intent to post
  const handleTweet = () => {
    if (!currentText.trim()) return;
    const encodedText = encodeURIComponent(currentText);
    const twitterUrl = `https://twitter.com/intent/tweet?text=${encodedText}`;
    window.open(twitterUrl, '_blank');
  };

  return (
    <div className="text-zinc-100 p-4 md:p-8 font-sans selection:bg-white/20 selection:text-white">
      <div className="text-center text-xs text-danger mb-6">(Not Investment Advice / Do Your Own Research)</div>
      <div className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Actions */}
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-2">
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-white flex items-center gap-4">
              <span className="text-[#39FF14] text-5xl md:text-6xl">#1</span> Execute Raid
            </h1>
            <p className="text-zinc-400 text-base leading-relaxed">
              Select your engagement parameters below. Your operation will be pre-filled, but you maintain full edit control before execution.
            </p>
          </div>

          <div className="space-y-3 pt-4">
            <div className="text-sm font-bold text-zinc-500 uppercase tracking-widest mb-2">Select Operation Type</div>
            
            <button
              onClick={() => generateRandomPost('short')}
              className={`w-full flex items-center justify-between p-5 border rounded-xl transition-all ${
                postType === 'short' 
                  ? 'bg-white/10 border-white/20 text-white' 
                  : 'bg-transparent border-white/10 text-zinc-400 hover:bg-white/5 hover:border-white/20'
              }`}
            >
              <div className="flex items-center gap-4">
                <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center font-bold text-white">A</div>
                <div className="text-left">
                  <div className="font-bold text-lg text-white">Free Twitter</div>
                  <div className="text-sm text-zinc-500 mt-0.5">(Short Tweet)</div>
                </div>
              </div>
              <ChevronRight className={`w-6 h-6 ${postType === 'short' ? 'text-white' : 'text-zinc-600'}`} />
            </button>

            <button
              onClick={() => generateRandomPost('long')}
              className={`w-full flex items-center justify-between p-5 border rounded-xl transition-all ${
                postType === 'long' 
                  ? 'bg-white/10 border-white/20 text-white' 
                  : 'bg-transparent border-white/10 text-zinc-400 hover:bg-white/5 hover:border-white/20'
              }`}
            >
              <div className="flex items-center gap-4">
                <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center font-bold text-white">B</div>
                <div className="text-left">
                  <div className="font-bold text-lg text-white">Premium Twitter</div>
                  <div className="text-sm text-zinc-500 mt-0.5">(Long Tweet)</div>
                </div>
              </div>
              <ChevronRight className={`w-6 h-6 ${postType === 'long' ? 'text-white' : 'text-zinc-600'}`} />
            </button>

            <button
              onClick={() => {
                setCurrentText("");
                setPostType('custom');
              }}
              className={`w-full flex items-center justify-between p-5 border rounded-xl transition-all ${
                postType === 'custom' 
                  ? 'bg-white/10 border-white/20 text-white' 
                  : 'bg-transparent border-white/10 text-zinc-400 hover:bg-white/5 hover:border-white/20'
              }`}
            >
              <div className="flex items-center gap-4">
                <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center font-bold text-white">C</div>
                <div className="text-left">
                  <div className="font-bold text-lg text-white">Write my own Tweet</div>
                  <div className="text-sm text-zinc-500 mt-0.5">(Custom Payload)</div>
                </div>
              </div>
              <ChevronRight className={`w-6 h-6 ${postType === 'custom' ? 'text-white' : 'text-zinc-600'}`} />
            </button>
            
            <div className="pt-4">
              <button
                onClick={handleTweet}
                disabled={!currentText.trim()}
                className="w-full flex items-center justify-between p-5 border border-[#39FF14]/30 bg-[#39FF14]/10 hover:bg-[#39FF14]/20 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl transition-all text-[#39FF14]"
              >
                <div className="flex items-center gap-4">
                  <div className="w-8 h-8 rounded-full bg-[#39FF14]/20 flex items-center justify-center font-bold text-[#39FF14]">D</div>
                  <div className="text-left">
                    <div className="font-bold text-lg">Just select and execute</div>
                    <div className="text-sm opacity-80 mt-0.5">(Execute Post)</div>
                  </div>
                </div>
                <Twitter className="w-6 h-6" />
              </button>
            </div>
          </div>
          
          {/* Status Box */}
          <div className="bg-[#0a0a0a] border border-white/10 rounded-xl p-4 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-zinc-400 shrink-0 mt-0.5" />
            <div className="text-xs text-zinc-400 leading-relaxed">
              <strong className="text-zinc-200 block mb-1">Execution Protocol</strong>
              After dispatching to X, copy your post link and submit it to the community proving ground for validation and boosting.
            </div>
          </div>
        </div>

        {/* Right Column: Terminal/Editor */}
        <div className="lg:col-span-7">
          <div className="bg-[#0a0a0a] border border-white/10 rounded-xl h-full flex flex-col overflow-hidden relative">
            
            {/* Terminal Header */}
            <div className="bg-[#111111] border-b border-white/10 p-4 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                  Payload Editor
                </span>
              </div>
              {postType && (
                <button 
                  onClick={() => generateRandomPost(postType)}
                  className="text-zinc-500 hover:text-white flex items-center gap-1.5 text-xs font-semibold uppercase transition-colors"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Regenerate
                </button>
              )}
            </div>

            {/* Editor Body */}
            <div className="p-1 flex-grow relative min-h-[300px]">
              {!postType ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-zinc-600 p-6 text-center">
                  <Terminal className="w-10 h-10 mb-4 opacity-30" />
                  <p className="text-sm">Awaiting operation parameters...</p>
                </div>
              ) : (
                <textarea
                  value={currentText}
                  onChange={handleTextChange}
                  className="w-full h-full min-h-[300px] bg-transparent text-zinc-200 p-5 focus:outline-none resize-none font-sans leading-relaxed selection:bg-white/20"
                  placeholder="Payload loading..."
                />
              )}
            </div>

            {/* Terminal Footer / Action */}
            <div className="p-4 bg-[#111111] border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-xs font-bold text-zinc-500 flex items-center gap-2">
                {postType ? `${currentText.length} CHARACTERS LOADED` : 'SYSTEM IDLE'}
              </div>
              
              <button
                onClick={handleTweet}
                disabled={!currentText.trim()}
                className="w-full sm:w-auto flex items-center justify-center gap-2 bg-white hover:bg-zinc-200 disabled:bg-zinc-800 disabled:text-zinc-600 text-black px-6 py-2.5 rounded-lg font-bold transition-all disabled:cursor-not-allowed"
              >
                <Twitter className="w-4 h-4" />
                EXECUTE POST
              </button>
            </div>
          </div>
        </div>

      </div>

      {/* --- NEW PROVING GROUND SECTION --- */}
      <div className="max-w-4xl mx-auto mt-16 space-y-6">
        <div className="border-t border-white/10 pt-12">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-white flex items-center gap-4 mb-2">
            <span className="text-[#39FF14] text-4xl md:text-5xl">#2</span> Add Engagement
          </h2>
          <p className="text-zinc-400 text-base">
            Visit recent submissions below. Retweet or like to build momentum.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 pt-4">
          
          {/* Feed List */}
          <div className="md:col-span-8 space-y-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold text-zinc-300">Recent Raids</h3>
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-500" />
                <input 
                  type="text" 
                  placeholder="Filter by username..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-[#0a0a0a] border border-white/10 rounded-lg text-xs py-1.5 pl-8 pr-3 text-white focus:outline-none focus:border-white/30"
                />
              </div>
            </div>

            <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2">
              {filteredSubmissions.length === 0 ? (
                <div className="text-center py-8 text-zinc-600 border border-dashed border-white/10 rounded-xl">
                  No submissions found.
                </div>
              ) : (
                filteredSubmissions.slice(0, 10).map((sub) => (
                  <div key={sub.id} className="bg-[#0a0a0a] border border-white/10 rounded-lg p-4 flex flex-col sm:flex-row justify-between gap-4">
                    <div className="space-y-1.5 overflow-hidden">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white text-sm">@{sub.username}</span>
                        <span className="text-xs text-zinc-600">{new Date(sub.timestamp?.seconds * 1000).toLocaleTimeString()}</span>
                        {sub.status === 'passed' && <span className="bg-[#39FF14]/10 text-[#39FF14] border border-[#39FF14]/20 text-[10px] px-2 py-0.5 rounded uppercase font-bold tracking-wider">Passed</span>}
                        {sub.status === 'failed' && <span className="bg-red-500/10 text-red-400 border border-red-500/20 text-[10px] px-2 py-0.5 rounded uppercase font-bold tracking-wider">Failed</span>}
                        {sub.status === 'pending' && <span className="bg-white/5 text-zinc-400 border border-white/10 text-[10px] px-2 py-0.5 rounded uppercase font-bold tracking-wider">Pending</span>}
                      </div>
                      <a href={sub.tweetUrl} target="_blank" rel="noreferrer" className="text-xs text-zinc-400 hover:text-white flex items-center gap-1 truncate max-w-[300px]">
                        <ExternalLink className="w-3 h-3 shrink-0" />
                        {sub.tweetUrl}
                      </a>
                    </div>
                    
                    <div className="flex items-center gap-2 shrink-0">
                      <a 
                        href={`https://twitter.com/intent/retweet?tweet_id=${sub.tweetUrl.split('/').pop()}`}
                        target="_blank"
                        rel="noreferrer"
                        className="p-2 rounded bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-emerald-400 hover:border-emerald-500/50 transition-colors"
                        title="Retweet"
                      >
                        <RefreshCw className="w-4 h-4" />
                      </a>
                      <a 
                        href={`https://twitter.com/intent/like?tweet_id=${sub.tweetUrl.split('/').pop()}`}
                        target="_blank"
                        rel="noreferrer"
                        className="p-2 rounded bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-red-400 hover:border-red-500/50 transition-colors"
                        title="Like"
                      >
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
                      </a>
                    </div>

                    {/* Mod Action Buttons */}
                    {isAdmin && (
                      <div className="flex items-center gap-2 shrink-0 border-l border-white/10 pl-2 ml-2">
                        <button 
                          onClick={() => moderateSubmission(sub.id, 'passed')}
                          disabled={sub.status === 'passed'}
                          className="p-1.5 rounded bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-emerald-400 hover:border-emerald-500/50 disabled:opacity-50 transition-colors"
                          title="Pass"
                        >
                          <CheckCircle className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => moderateSubmission(sub.id, 'failed')}
                          disabled={sub.status === 'failed'}
                          className="p-1.5 rounded bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-red-400 hover:border-red-500/50 disabled:opacity-50 transition-colors"
                          title="Fail"
                        >
                          <XCircle className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Leaderboard */}
          <div className="md:col-span-4 space-y-4">
            <h3 className="font-semibold text-zinc-300 flex items-center gap-2">
              <Trophy className="w-4 h-4 text-[#39FF14]" />
              Leaderboard
            </h3>
            
            <div className="bg-[#0a0a0a] border border-white/10 rounded-xl overflow-hidden">
              <div className="bg-[#111111] px-4 py-3 border-b border-white/10 text-xs font-bold text-zinc-500 uppercase tracking-wider flex justify-between">
                <span>Raider</span>
                <span>Score</span>
              </div>
              <div className="divide-y divide-white/5">
                {sortedLeaderboard.length === 0 ? (
                  <div className="px-4 py-6 text-center text-sm text-zinc-600">
                    No points awarded yet.
                  </div>
                ) : (
                  sortedLeaderboard.map((user, index) => (
                    <div key={user.username} className="px-4 py-3 flex justify-between items-center hover:bg-white/[0.02] transition-colors">
                      <div className="flex items-center gap-3">
                        <span className={`text-xs font-bold w-4 text-center ${index === 0 ? 'text-[#39FF14]' : index === 1 ? 'text-zinc-300' : index === 2 ? 'text-zinc-500' : 'text-zinc-600'}`}>
                          {index + 1}
                        </span>
                        <span className="text-sm font-medium text-white">@{user.username}</span>
                      </div>
                      <span className="text-sm font-bold text-[#39FF14]">{user.score}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
            <p className="text-[10px] text-zinc-600 text-center uppercase tracking-wider mt-2">
              10 points awarded per validated raid
            </p>
          </div>

        </div>

        <div className="border-t border-white/10 pt-12">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-white flex items-center gap-4 mb-2">
            <span className="text-[#39FF14] text-4xl md:text-5xl">#3</span> Submit Proof
          </h2>
          <p className="text-zinc-400 text-base">
            Paste your tweet URL below after posting to earn points. Moderators will validate submissions.
          </p>
        </div>

        {/* Submit Form */}
        <form onSubmit={handleSubmitProof} className="bg-[#0a0a0a] border border-white/10 rounded-xl p-5 flex flex-col md:flex-row gap-4">
          <div className="flex-[2] relative">
            <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
            <input 
              type="text" 
              placeholder="Paste X/Twitter URL here..." 
              value={inputUrl}
              onChange={(e) => setInputUrl(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-800 rounded-lg py-3 pl-10 pr-4 text-base text-white focus:outline-none focus:border-emerald-500 transition-colors"
            />
          </div>
          <button 
            type="submit"
            disabled={!inputUrl.trim()}
            className="bg-white hover:bg-zinc-200 disabled:bg-zinc-800 disabled:text-zinc-600 text-black font-bold py-3 px-8 rounded-lg transition-colors flex items-center justify-center gap-2 whitespace-nowrap text-lg"
          >
            Submit Proof
          </button>
        </form>
      </div>
      
      {/* Mod Status at Bottom */}
      <div className="mt-12 flex justify-center pb-8">
        {isAdmin && (
          <div className="text-[#39FF14] text-sm font-bold flex items-center gap-2">
            <ShieldCheck className="w-4 h-4" /> Moderator Session Active
          </div>
        )}
      </div>
    </div>
  );
}
