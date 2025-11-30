module sui_sweeper::scam_nft {
    use std::string::{String};
    use sui::url::{Self, Url};
    use sui::event;
    use sui::object::{Self, UID, ID};
    use sui::tx_context::{Self, TxContext};
    use sui::transfer;

    // The NFT Struct
    public struct ScamNFT has key, store {
        id: UID,
        name: String,
        description: String,
        url: Url,
    }

    // Event to track minting
    public struct MintEvent has copy, drop {
        object_id: ID,
        creator: address,
        name: String,
    }

    // Public function to mint an NFT
    public fun mint(
        name: String,
        description: String,
        url: vector<u8>,
        ctx: &mut TxContext
    ) {
        let sender = tx_context::sender(ctx);
        
        let nft = ScamNFT {
            id: object::new(ctx),
            name,
            description,
            url: url::new_unsafe_from_bytes(url)
        };

        event::emit(MintEvent {
            object_id: object::id(&nft),
            creator: sender,
            name: name,
        });

        // Transfer the NFT to the person who called the function
        transfer::public_transfer(nft, sender);
    }
}