import { ConnectButton, useCurrentAccount, useSignAndExecuteTransaction, useSuiClientQuery } from "@mysten/dapp-kit";
import { Transaction } from "@mysten/sui/transactions";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Flame, ShieldCheck, Ghost, Plus, X, Zap, CheckCircle, AlertTriangle, Trash2 } from "lucide-react";

const NULL_ADDRESS = "0x0000000000000000000000000000000000000000000000000000000000000000";
const SCAM_KEYWORDS = ["claim", "reward", "prize", "winner", "airdrop", "$", "voucher", "ticket"];

// 🔥 HARDCODED PACKAGE ID (Automated)
const PACKAGE_ID = "0xd4a73ae88d5178cd90237efe496979558af1df35fa145a331e360c4c0c584859";

// --- COMPONENTS ---

const FloatingShape = ({ delay, color, top, left, type }: any) => (
  <motion.div
    className={`absolute border-4 border-black z-0 opacity-50 pointer-events-none ${type === 'circle' ? 'rounded-full' : ''}`}
    style={{ 
      top, left, 
      backgroundColor: color, 
      width: Math.random() * 60 + 40, 
      height: Math.random() * 60 + 40 
    }}
    animate={{
      y: [0, -30, 0],
      rotate: [0, 20, -20, 0],
      scale: [1, 1.1, 1]
    }}
    transition={{ repeat: Infinity, duration: 5 + Math.random() * 5, delay }}
  />
);

const Toast = ({ id, message, type, onClose }: { id: string, message: string, type: 'success' | 'error', onClose: (id: string) => void }) => {
  useEffect(() => {
    const timer = setTimeout(() => onClose(id), 4000);
    return () => clearTimeout(timer);
  }, [id, onClose]);

  return (
    <motion.div
      layout
      initial={{ x: 100, opacity: 0, rotate: 5 }}
      animate={{ x: 0, opacity: 1, rotate: 0 }}
      exit={{ x: 100, opacity: 0 }}
      className={`
        flex items-center gap-3 px-6 py-4 mb-3 border-4 border-black shadow-hard min-w-[300px]
        ${type === 'success' ? 'bg-[#A3E635]' : 'bg-[#F87171] text-white'}
      `}
    >
      {type === 'success' ? <CheckCircle className="w-6 h-6" /> : <AlertTriangle className="w-6 h-6 text-black" />}
      <p className={`font-black text-lg ${type === 'error' ? 'text-black' : ''}`}>{message}</p>
      <button onClick={() => onClose(id)} className="ml-auto">
        <X className="w-5 h-5 hover:scale-125 transition-transform text-black" />
      </button>
    </motion.div>
  );
};

function App() {
  const account = useCurrentAccount();
  const { mutate: signAndExecute } = useSignAndExecuteTransaction();
  const [filter, setFilter] = useState<"ALL" | "SCAM" | "LEGIT">("ALL");
  
  const [isMintModalOpen, setIsMintModalOpen] = useState(false);
  const [mintForm, setMintForm] = useState({ name: "", desc: "", url: "" });
  
  // Burn Confirm Modal State
  const [isBurnModalOpen, setIsBurnModalOpen] = useState(false);
  const [itemToBurn, setItemToBurn] = useState<string | null>(null);

  const [toasts, setToasts] = useState<{ id: string, message: string, type: 'success' | 'error' }[]>([]);

  const addToast = (message: string, type: 'success' | 'error') => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const { data: objects, isPending, refetch } = useSuiClientQuery(
    "getOwnedObjects",
    {
      owner: account?.address || "",
      options: { showContent: true, showDisplay: true, showType: true },
    },
    {
      enabled: !!account,
      refetchInterval: 5000,
    }
  );

  const filteredObjects = objects?.data
    ?.map((obj) => {
      const display = obj.data?.display?.data;
      const content = obj.data?.content as any;
      
      const name = display?.name || content?.fields?.name || "Unknown Object";
      const description = display?.description || content?.fields?.description || "";
      const imageUrl = display?.image_url || display?.url || content?.fields?.url || content?.fields?.image_url;
      
      const lowerName = name.toLowerCase();
      const lowerDesc = description.toLowerCase();
      const isScam = SCAM_KEYWORDS.some((k) => lowerName.includes(k) || lowerDesc.includes(k));
      
      return {
        id: obj.data?.objectId,
        name,
        description,
        imageUrl,
        category: isScam ? "SCAM" : "LEGIT",
      };
    })
    .filter((item) => item.imageUrl)
    .filter((item) => {
      if (filter === "ALL") return true;
      return item.category === filter;
    }) || [];

  const handleCustomMint = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mintForm.name || !mintForm.url) {
        addToast("Name and Image URL are required!", "error");
        return;
    }

    const tx = new Transaction();
    tx.moveCall({
      target: `${PACKAGE_ID}::scam_nft::mint`,
      arguments: [
        tx.pure.string(mintForm.name),
        tx.pure.string(mintForm.desc || "Minted via Sui Sweeper"),
        tx.pure.string(mintForm.url),
      ],
    });

    signAndExecute(
      { transaction: tx },
      {
        onSuccess: () => {
          addToast("Minting Started! 🚀 Check your wallet.", "success");
          setMintForm({ name: "", desc: "", url: "" });
          setIsMintModalOpen(false);
          setTimeout(refetch, 3000);
        },
        onError: (err) => {
          console.error(err);
          addToast("Mint Failed. Check console.", "error");
        }
      }
    );
  };

  const requestBurn = (objectId: string) => {
    setItemToBurn(objectId);
    setIsBurnModalOpen(true);
  };

  const confirmBurn = () => {
    if (!itemToBurn) return;
    
    const tx = new Transaction();
    tx.transferObjects([tx.object(itemToBurn)], tx.pure.address(NULL_ADDRESS));

    signAndExecute(
      { transaction: tx },
      {
        onSuccess: () => {
          addToast("Item Burned Successfully! 🔥", "success");
          setIsBurnModalOpen(false);
          setItemToBurn(null);
          setTimeout(refetch, 3000);
        },
        onError: (err) => {
            console.error(err);
            addToast("Burn Failed. Low Gas?", "error");
            setIsBurnModalOpen(false);
            setItemToBurn(null);
        }
      }
    );
  };

  return (
    <div className="min-h-screen font-sans text-black relative overflow-hidden cartoon-bg">
      
      <div className="fixed top-4 right-4 z-[100] flex flex-col items-end pointer-events-none">
        <div className="pointer-events-auto">
            <AnimatePresence>
            {toasts.map((toast) => (
                <Toast key={toast.id} {...toast} onClose={removeToast} />
            ))}
            </AnimatePresence>
        </div>
      </div>

      <FloatingShape color="#FDE047" top="10%" left="5%" type="square" delay={0} />
      <FloatingShape color="#F472B6" top="20%" left="80%" type="circle" delay={2} />
      <FloatingShape color="#34D399" top="60%" left="15%" type="circle" delay={1} />
      <FloatingShape color="#60A5FA" top="75%" left="85%" type="square" delay={3} />

      <div className="relative z-10 p-4 sm:p-8">
        
        <header className="max-w-7xl mx-auto mb-16 flex flex-col md:flex-row justify-between items-center gap-8">
          <motion.div 
            whileHover={{ rotate: 2, scale: 1.05 }}
            className="bg-white border-4 border-black shadow-hard p-6 rotate-[-2deg] cursor-pointer"
          >
            <h1 className="text-5xl font-black flex items-center gap-3 tracking-tighter italic">
              <Flame className="w-12 h-12 text-orange-500 fill-orange-500 animate-pulse" />
              SUI SWEEPER
            </h1>
          </motion.div>

          <div className="flex flex-wrap justify-center items-center gap-6">
            {account && (
              <motion.button
                whileHover={{ scale: 1.05, y: -4 }}
                whileTap={{ scale: 0.95, y: 0 }}
                onClick={() => setIsMintModalOpen(true)}
                className="bg-[#A3E635] text-black font-black text-xl border-4 border-black shadow-hard px-6 py-3 flex items-center gap-2"
              >
                <Plus className="w-6 h-6 stroke-[3px]" />
                MINT NFT
              </motion.button>
            )}
            
            <div className="border-4 border-black shadow-hard bg-white hover:translate-y-1 transition-transform">
              <ConnectButton />
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto">
          {!account ? (
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="flex flex-col items-center justify-center mt-20 bg-white border-4 border-black shadow-hard-lg p-16 max-w-3xl mx-auto text-center rotate-1"
            >
              <Ghost className="w-32 h-32 mb-8 text-[#8B5CF6]" />
              <h2 className="text-4xl font-black mb-4 italic">GHOST TOWN?</h2>
              <p className="text-2xl font-bold text-gray-600">Connect your wallet to start sweeping!</p>
            </motion.div>
          ) : (
            <>
              <div className="flex justify-center gap-6 mb-12 flex-wrap">
                {(["ALL", "SCAM", "LEGIT"] as const).map((f) => (
                  <motion.button
                    key={f}
                    whileHover={{ y: -6 }}
                    whileTap={{ y: 0 }}
                    onClick={() => setFilter(f)}
                    className={`
                      px-10 py-4 text-2xl font-black border-4 border-black shadow-hard transition-all uppercase tracking-wider
                      ${filter === f 
                        ? "bg-[#F472B6] text-white -rotate-2" 
                        : "bg-white text-black hover:bg-[#FEF08A] rotate-1"}
                    `}
                  >
                    {f}
                  </motion.button>
                ))}
              </div>

              {!isPending && filteredObjects.length === 0 && (
                <div className="flex flex-col items-center justify-center mt-10 bg-white border-4 border-black shadow-hard p-12 text-center mx-auto max-w-2xl">
                  <ShieldCheck className="w-24 h-24 text-green-500 mb-6" />
                  <h2 className="text-3xl font-black mb-2">SO FRESH, SO CLEAN!</h2>
                  <p className="text-xl font-bold text-gray-500">No items found.</p>
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    onClick={() => setIsMintModalOpen(true)}
                    className="mt-6 bg-black text-white font-bold px-6 py-3 rounded-full flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    Mint First Item
                  </motion.button>
                </div>
              )}

              <motion.div 
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-10"
                initial="hidden"
                animate="show"
                variants={{
                  show: { transition: { staggerChildren: 0.1 } }
                }}
              >
                <AnimatePresence>
                  {filteredObjects.map((item) => (
                    <motion.div
                      key={item.id}
                      layout
                      variants={{
                        hidden: { opacity: 0, scale: 0.5, rotate: -5 },
                        show: { opacity: 1, scale: 1, rotate: 0 }
                      }}
                      exit={{ scale: 0, opacity: 0, rotate: 20 }}
                      whileHover={{ y: -10, rotate: 1, transition: { duration: 0.2 } }}
                      className="bg-white border-4 border-black shadow-hard flex flex-col relative overflow-hidden h-[450px]"
                    >
                       <div className="bg-black text-white px-3 py-1 font-mono text-xs flex justify-between items-center border-b-4 border-black">
                        <span>ID: {item.id?.slice(0,6)}</span>
                        <span className="text-green-400 font-bold">ON-CHAIN</span>
                      </div>

                      <div className="h-56 overflow-hidden border-b-4 border-black bg-gray-100 relative p-2">
                          <img 
                            src={item.imageUrl} 
                            alt={item.name} 
                            className="w-full h-full object-contain drop-shadow-md"
                            onError={(e) => { (e.target as HTMLImageElement).src = "https://placehold.co/400x400/black/white?text=No+Image"; }}
                          />
                      </div>

                      <div className="p-5 flex-1 flex flex-col justify-between bg-[#ffffff]">
                        <div>
                          <div className="flex justify-between items-start mb-2">
                            <h3 className="text-2xl font-black leading-none line-clamp-2">{item.name}</h3>
                            <span className={`
                              border-2 border-black px-2 py-0.5 font-bold text-xs uppercase ml-2 whitespace-nowrap shadow-hard-sm
                              ${item.category === "SCAM" ? "bg-red-500 text-white" : "bg-green-400 text-black"}
                            `}>
                              {item.category}
                            </span>
                          </div>
                          <p className="text-sm font-bold text-gray-500 line-clamp-2 border-l-4 border-gray-300 pl-2">
                            {item.description || "No description provided."}
                          </p>
                        </div>
                        
                        <motion.button
                          whileHover={{ scale: 1.02, x: 2, y: 2, boxShadow: "0px 0px 0px 0px #000" }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => requestBurn(item.id!)}
                          className="w-full mt-4 bg-[#ef4444] text-white font-black text-lg py-3 border-4 border-black shadow-hard flex items-center justify-center gap-2 hover:bg-red-600 transition-all"
                        >
                          <Zap className="w-5 h-5 fill-white" />
                          BURN IT!
                        </motion.button>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </motion.div>
            </>
          )}
        </main>

        {/* MINT MODAL */}
        <AnimatePresence>
          {isMintModalOpen && (
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/80 z-[50] flex items-center justify-center p-4 backdrop-blur-sm"
            >
              <motion.div
                initial={{ scale: 0.5, rotate: -10 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0.5, rotate: 10 }}
                className="bg-[#FEF08A] border-4 border-black shadow-hard-lg w-full max-w-md relative overflow-hidden"
              >
                <div className="bg-black text-white p-4 flex justify-between items-center">
                  <h3 className="text-2xl font-black flex items-center gap-2">
                    <Plus className="w-6 h-6" /> MINT MACHINE
                  </h3>
                  <button onClick={() => setIsMintModalOpen(false)}><X className="w-8 h-8 hover:text-red-500" /></button>
                </div>

                <form onSubmit={handleCustomMint} className="p-6 space-y-4">
                  <div className="bg-white p-4 border-4 border-black shadow-hard-sm -rotate-1">
                    <label className="block font-black text-sm mb-1">NAME</label>
                    <input type="text" className="w-full bg-gray-100 border-2 border-black p-2 font-bold outline-none" 
                      value={mintForm.name} onChange={(e) => setMintForm({...mintForm, name: e.target.value})} autoFocus />
                  </div>
                  <div className="bg-white p-4 border-4 border-black shadow-hard-sm rotate-1">
                    <label className="block font-black text-sm mb-1">DESCRIPTION</label>
                    <input type="text" className="w-full bg-gray-100 border-2 border-black p-2 font-bold outline-none" 
                      value={mintForm.desc} onChange={(e) => setMintForm({...mintForm, desc: e.target.value})} />
                  </div>
                  <div className="bg-white p-4 border-4 border-black shadow-hard-sm -rotate-1">
                    <label className="block font-black text-sm mb-1">IMAGE URL</label>
                    <input type="text" placeholder="https://..." className="w-full bg-gray-100 border-2 border-black p-2 font-bold outline-none" 
                      value={mintForm.url} onChange={(e) => setMintForm({...mintForm, url: e.target.value})} />
                  </div>
                  <button type="submit" className="w-full bg-[#A3E635] border-4 border-black shadow-hard py-4 text-2xl font-black uppercase hover:bg-[#bef264]">
                    MINT IT
                  </button>
                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* BURN CONFIRM MODAL (No more alert!) */}
        <AnimatePresence>
          {isBurnModalOpen && (
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/90 z-[60] flex items-center justify-center p-4 backdrop-blur-md"
            >
              <motion.div
                initial={{ scale: 0.8, y: 50 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.8, y: 50 }}
                className="bg-white border-4 border-black shadow-hard-lg w-full max-w-md text-center p-8 relative"
              >
                 <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-red-500 border-4 border-black p-4 rounded-full shadow-hard">
                    <Trash2 className="w-10 h-10 text-white" />
                 </div>

                 <h3 className="text-3xl font-black mt-6 mb-2">ARE YOU SURE?</h3>
                 <p className="text-lg font-bold text-gray-600 mb-8">
                    This action is <span className="text-red-600 underline decoration-4 decoration-red-500">PERMANENT</span>. 
                    The item will be sent to the void (NULL address) forever.
                 </p>

                 <div className="flex flex-col gap-3">
                    <motion.button 
                        whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                        onClick={confirmBurn}
                        className="w-full bg-red-500 text-white border-4 border-black shadow-hard py-4 text-xl font-black hover:bg-red-600"
                    >
                        YES, BURN IT! 🔥
                    </motion.button>
                    <button 
                        onClick={() => setIsBurnModalOpen(false)}
                        className="w-full font-bold text-gray-500 hover:text-black mt-2"
                    >
                        CANCEL
                    </button>
                 </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}

export default App;
