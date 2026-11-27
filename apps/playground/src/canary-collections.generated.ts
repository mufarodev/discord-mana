export interface CanaryCollection { id: string; name: string; chunk: string; groups: { title: string; stories: { id: string; name: string }[] }[] }
export const CANARY_COLLECTIONS: CanaryCollection[] = [
  {
    "id": "payments",
    "name": "Payments",
    "chunk": "582695",
    "groups": [
      {
        "title": "Checkout",
        "stories": [
          {
            "id": "checkout-test-panel",
            "name": "Checkout Test Panel"
          },
          {
            "id": "checkout-error-boundary",
            "name": "Checkout Error Simulators"
          }
        ]
      },
      {
        "title": "Unified Checkout",
        "stories": [
          {
            "id": "unified-checkout-stateless-modal",
            "name": "Modal: Unified Checkout Stateless Modal"
          },
          {
            "id": "unified-checkout-order-summary",
            "name": "Primitive: Order Summary Accordion"
          },
          {
            "id": "unified-checkout-nitro-plan-select",
            "name": "Primitive: Nitro Plan Select"
          },
          {
            "id": "unified-checkout-subscription-details",
            "name": "Primitive: Subscription Details Accordion"
          },
          {
            "id": "unified-checkout-purchase-item",
            "name": "Primitive: Purchase Item"
          },
          {
            "id": "unified-checkout-payment-select",
            "name": "Primitive: Payment Select"
          },
          {
            "id": "unified-checkout-legal-copy",
            "name": "Primitive: Legal Copy"
          },
          {
            "id": "unified-checkout-gift-redemption-link",
            "name": "Primitive: Gift Redemption Link"
          },
          {
            "id": "unified-checkout-plan-radio-group",
            "name": "Primitive: Plan Radio Group"
          },
          {
            "id": "checkout-store-country-row",
            "name": "Primitive: Store Country Row"
          },
          {
            "id": "checkout-store-relocation-notice",
            "name": "Primitive: Store Relocation Notice"
          }
        ]
      },
      {
        "title": "Gift Card",
        "stories": [
          {
            "id": "gift-card-redemption-modal",
            "name": "Redemption Modal"
          },
          {
            "id": "gift-card-redemption-success-modal",
            "name": "Success Modal"
          }
        ]
      },
      {
        "title": "Payment Elements",
        "stories": [
          {
            "id": "stripe-payment-element",
            "name": "Stripe Payment Element"
          },
          {
            "id": "stripe-address-element",
            "name": "Stripe Address Element"
          },
          {
            "id": "joined-payment-address-elements",
            "name": "Joined Payment + Address"
          }
        ]
      },
      {
        "title": "Add Payment (Legacy Checkout)",
        "stories": [
          {
            "id": "add-payment-step",
            "name": "Add Payment Step"
          }
        ]
      },
      {
        "title": "Checkout Review Step",
        "stories": [
          {
            "id": "collectibles-checkout-review-step",
            "name": "Collectibles Review Step"
          },
          {
            "id": "premium-checkout-review-step",
            "name": "Premium Review Step"
          }
        ]
      },
      {
        "title": "Miscellaneous",
        "stories": [
          {
            "id": "deep-link-test",
            "name": "Deep Link Test"
          },
          {
            "id": "standalone-redirect",
            "name": "Redirect To Standalone"
          },
          {
            "id": "order-sku-test",
            "name": "Order SKU"
          },
          {
            "id": "stripe-components",
            "name": "Stripe Components"
          }
        ]
      }
    ]
  },
  {
    "id": "virtual-currency",
    "name": "Virtual Currency",
    "chunk": "582695",
    "groups": [
      {
        "title": "Balance Widget Pill",
        "stories": [
          {
            "id": "balance-widget-pill",
            "name": "Balance Widget Pill"
          },
          {
            "id": "balance-widget-pill-loading",
            "name": "Balance Widget Pill Loading State"
          }
        ]
      },
      {
        "title": "Balance Widget",
        "stories": [
          {
            "id": "balance-widget-card",
            "name": "Balance Widget Card"
          },
          {
            "id": "balance-widget-menu",
            "name": "Balance Widget Menu"
          }
        ]
      },
      {
        "title": "Orb Wallet",
        "stories": [
          {
            "id": "orb-wallet-stateless",
            "name": "Example Orb Wallet"
          },
          {
            "id": "orb-wallet-stateful",
            "name": "User (Stateful) Orb Wallet"
          },
          {
            "id": "orb-wallet-black-friday-rust-card",
            "name": "Black Friday Rust Card"
          },
          {
            "id": "orb-wallet-black-friday-bloons-card",
            "name": "Black Friday Bloons TD 6 Card"
          }
        ]
      },
      {
        "title": "Orb Checkout",
        "stories": [
          {
            "id": "orb-checkout-modal",
            "name": "Orb Checkout Modals"
          }
        ]
      },
      {
        "title": "Orb Onboarding",
        "stories": [
          {
            "id": "orb-onboarding-reset",
            "name": "Orb Onboarding Reset"
          }
        ]
      }
    ]
  },
  {
    "id": "nitro",
    "name": "Nitro",
    "chunk": "582695",
    "groups": [
      {
        "title": "Nitro Components",
        "stories": [
          {
            "id": "animated-border-card",
            "name": "AnimatedBorderCard"
          },
          {
            "id": "cancellation-flow",
            "name": "Cancellation Flow"
          },
          {
            "id": "expressive-progress",
            "name": "Expressive Progress"
          },
          {
            "id": "horizontal-scroll-list",
            "name": "Horizontal Scroll List"
          },
          {
            "id": "mini-premium-tooltip",
            "name": "Mini Premium Tooltip"
          },
          {
            "id": "premium-tooltip",
            "name": "Premium Tooltip"
          },
          {
            "id": "tab-tooltip",
            "name": "Tab Tooltip"
          }
        ]
      },
      {
        "title": "Marketing Home",
        "stories": [
          {
            "id": "bento-box",
            "name": "Bento Box"
          }
        ]
      },
      {
        "title": "Perks",
        "stories": [
          {
            "id": "perk-card",
            "name": "Perk Card"
          }
        ]
      },
      {
        "title": "Nitro Upsells",
        "stories": [
          {
            "id": "burst-reactions-upsell",
            "name": "Burst Reactions Upsell"
          },
          {
            "id": "premium-profile-upsell",
            "name": "Premium Profile Upsell"
          },
          {
            "id": "premium-message-length-upsell",
            "name": "Premium Message Length Upsell"
          },
          {
            "id": "premium-message-length-roadblock-upsell",
            "name": "Premium Message Length Roadblock Upsell"
          },
          {
            "id": "premium-profile-decoration-upsell",
            "name": "Premium Profile Decoration Upsell"
          },
          {
            "id": "premium-guild-cap-upsell",
            "name": "Premium Guild Cap Upsell"
          },
          {
            "id": "premium-animated-profile-upsell",
            "name": "Premium Animated Profile Upsell"
          },
          {
            "id": "premium-try-it-out-profile-upsell",
            "name": "Premium Try It Out Profile Upsell"
          },
          {
            "id": "premium-video-backgrounds-upsell",
            "name": "Premium Video Backgrounds Upsell"
          },
          {
            "id": "premium-guild-member-profile-upsell",
            "name": "Premium Guild Member Profile Upsell"
          },
          {
            "id": "hd-streaming-roadblock",
            "name": "HD Streaming Roadblock"
          },
          {
            "id": "emoji-picker-premium-upsell",
            "name": "Emoji Picker Premium Upsell"
          }
        ]
      },
      {
        "title": "Clips",
        "stories": [
          {
            "id": "clip-embed-overlay",
            "name": "Clip Embed Overlay"
          }
        ]
      }
    ]
  },
  {
    "id": "identity",
    "name": "Identity",
    "chunk": "582695",
    "groups": [
      {
        "title": "Editable Tile Button",
        "stories": [
          {
            "id": "add-tile-button",
            "name": "Add Button"
          },
          {
            "id": "edit-tile-button",
            "name": "Edit Button"
          },
          {
            "id": "deletable-edit-tile-button",
            "name": "Edit Button - Deletable"
          }
        ]
      },
      {
        "title": "Editable Tile Button Examples",
        "stories": [
          {
            "id": "avatar-button",
            "name": "Avatar Button"
          },
          {
            "id": "avatar-decoration-button",
            "name": "Avatar Decoration Button"
          },
          {
            "id": "nameplate-button",
            "name": "Nameplate Button"
          }
        ]
      },
      {
        "title": "Profile Banner",
        "stories": [
          {
            "id": "profile-banner",
            "name": "Profile Banner"
          }
        ]
      },
      {
        "title": "RichTextArea",
        "stories": [
          {
            "id": "rich-text-area",
            "name": "RichTextArea"
          }
        ]
      },
      {
        "title": "User Profile Embeds",
        "stories": [
          {
            "id": "user-profile-embed",
            "name": "User Profile"
          }
        ]
      }
    ]
  },
  {
    "id": "mfa",
    "name": "MFA",
    "chunk": "917195",
    "groups": [
      {
        "title": "MFA",
        "stories": [
          {
            "id": "mfa-modal",
            "name": "Challenge Modal"
          }
        ]
      }
    ]
  },
  {
    "id": "layout-system",
    "name": "Layout System",
    "chunk": "19576",
    "groups": [
      {
        "title": "Layout Builder",
        "stories": [
          {
            "id": "layout-builder",
            "name": "Layout Builder"
          },
          {
            "id": "orb-home",
            "name": "Orb Home (sample)"
          },
          {
            "id": "themed-images",
            "name": "Themed Images"
          },
          {
            "id": "layout-system-string",
            "name": "Layout System String"
          }
        ]
      },
      {
        "title": "Mana",
        "stories": [
          {
            "id": "layout-system-button",
            "name": "Button"
          },
          {
            "id": "layout-system-heading",
            "name": "Heading"
          },
          {
            "id": "layout-system-stack",
            "name": "Stack"
          },
          {
            "id": "layout-system-text",
            "name": "Text"
          },
          {
            "id": "layout-system-tooltip",
            "name": "Tooltip"
          }
        ]
      },
      {
        "title": "Containers",
        "stories": [
          {
            "id": "grid",
            "name": "Grid"
          },
          {
            "id": "card",
            "name": "Card"
          },
          {
            "id": "section",
            "name": "Section"
          },
          {
            "id": "background-image",
            "name": "BackgroundImage"
          },
          {
            "id": "gradient-background",
            "name": "GradientBackground"
          },
          {
            "id": "interactive-h-scroll",
            "name": "Interactive H Scroll"
          },
          {
            "id": "carousel",
            "name": "Carousel"
          },
          {
            "id": "skeleton",
            "name": "Skeleton"
          }
        ]
      },
      {
        "title": "Content Wrappers",
        "stories": [
          {
            "id": "narrow-content",
            "name": "NarrowContent"
          },
          {
            "id": "full-bleed-content",
            "name": "FullBleedContent"
          }
        ]
      },
      {
        "title": "Featured Blocks",
        "stories": [
          {
            "id": "featured-chip",
            "name": "FeaturedChip"
          },
          {
            "id": "featured-collection",
            "name": "FeaturedCollection"
          },
          {
            "id": "featured-product",
            "name": "FeaturedProduct"
          }
        ]
      },
      {
        "title": "Heroes",
        "stories": [
          {
            "id": "contained-hero",
            "name": "ContainedHero"
          },
          {
            "id": "full-hero",
            "name": "FullHero"
          }
        ]
      },
      {
        "title": "Recursive",
        "stories": [
          {
            "id": "skulist",
            "name": "SkuList"
          },
          {
            "id": "sub-layout-basic",
            "name": "SubLayout"
          },
          {
            "id": "sub-layout-skeleton",
            "name": "SubLayout - Loading State"
          }
        ]
      },
      {
        "title": "Sku",
        "stories": [
          {
            "id": "shopProduct-card",
            "name": "ShopProductCard"
          },
          {
            "id": "skupreview",
            "name": "SkuPreview"
          }
        ]
      },
      {
        "title": "Utilities",
        "stories": [
          {
            "id": "any",
            "name": "The Any Block"
          },
          {
            "id": "layout-system-image",
            "name": "Image"
          }
        ]
      }
    ]
  },
  {
    "id": "video-quest",
    "name": "Video Player",
    "chunk": "747013",
    "groups": [
      {
        "title": "Discord Video Player (Generic)",
        "stories": [
          {
            "id": "landscape-video-generic",
            "name": "Landscape"
          },
          {
            "id": "portrait-video-generic",
            "name": "Portrait"
          },
          {
            "id": "hls-video-generic",
            "name": "HLS"
          },
          {
            "id": "timeline-indicators-generic",
            "name": "Timeline Indicators"
          }
        ]
      },
      {
        "title": "Discord Multi Video Player (Experimental)",
        "stories": [
          {
            "id": "multi-video-player",
            "name": "Multi Video (POV switching)"
          }
        ]
      },
      {
        "title": "Clips Player",
        "stories": [
          {
            "id": "clips-player",
            "name": "Clips Player"
          }
        ]
      },
      {
        "title": "Composed Quest Player",
        "stories": [
          {
            "id": "landscape-video-composed",
            "name": "Landscape"
          },
          {
            "id": "portrait-video-composed",
            "name": "Portrait"
          },
          {
            "id": "landscape-video-composed-autoplay",
            "name": "Landscape — Autoplay"
          },
          {
            "id": "landscape-video-composed-persistence",
            "name": "Landscape — Progress Persistence"
          }
        ]
      }
    ]
  },
  {
    "id": "marketing",
    "name": "Marketing",
    "chunk": "727441",
    "groups": [
      {
        "title": "Premium Surfaces",
        "stories": [
          {
            "id": "announcement-modal",
            "name": "Announcement Modal"
          },
          {
            "id": "marketing-page-banner",
            "name": "Marketing Page Banner"
          },
          {
            "id": "nagbar",
            "name": "Nagbar"
          },
          {
            "id": "billing-settings-banner",
            "name": "Nitro Settings Banner"
          },
          {
            "id": "nitro-orbs-bonus-modal",
            "name": "Orbs Delivered Modal"
          },
          {
            "id": "payment-modal-banner",
            "name": "Payment Modal Banner"
          },
          {
            "id": "plan-select-card-banner",
            "name": "Plan Select Card Banner"
          },
          {
            "id": "premium-tab-badge",
            "name": "Premium Tab Badge"
          },
          {
            "id": "premium-tab-popover",
            "name": "Premium Tab Popover"
          },
          {
            "id": "premium-tab-tooltip",
            "name": "Premium Tab Tooltip"
          },
          {
            "id": "shop-nagbar",
            "name": "Shop Nagbar"
          },
          {
            "id": "nitro-shop-reward-modal",
            "name": "Shop Reward Modal"
          }
        ]
      },
      {
        "title": "Gifting Surfaces",
        "stories": [
          {
            "id": "billing-settings-nitro-gift-banner",
            "name": "Billing Settings Gift Banner"
          },
          {
            "id": "gift-customization-banner",
            "name": "Gift Customization Banner"
          },
          {
            "id": "gift-icon",
            "name": "Gift Icon"
          },
          {
            "id": "gift-icon-coachmark",
            "name": "Gift Icon Coachmark"
          },
          {
            "id": "gift-plan-selection-card-banner",
            "name": "Gift Plan Selection Card Banner"
          },
          {
            "id": "gift-reminder-nagbar",
            "name": "Gift Reminder Nagbar"
          }
        ]
      }
    ]
  },
  {
    "id": "slayer-storefront",
    "name": "Slayer Storefront",
    "chunk": "535449",
    "groups": [
      {
        "title": "Shop Card",
        "stories": [
          {
            "id": "storefront-card",
            "name": "Shop Card"
          }
        ]
      },
      {
        "title": "Modals",
        "stories": [
          {
            "id": "pdp-modal",
            "name": "PDP Modal"
          },
          {
            "id": "storefront-announcement-modal",
            "name": "Announcement Modal"
          }
        ]
      },
      {
        "title": "Components",
        "stories": [
          {
            "id": "exclusive-badge",
            "name": "ExclusiveBadge"
          },
          {
            "id": "in-game-item-tag",
            "name": "InGameItemTag"
          },
          {
            "id": "card-image",
            "name": "CardImage"
          },
          {
            "id": "game-promotion-banner",
            "name": "Game Promotion Banner"
          },
          {
            "id": "slayer-storefront-promotion-banner",
            "name": "Storefront Promotion Banner"
          },
          {
            "id": "slayer-storefront-pdp-promotion-banner",
            "name": "PDP Promotion Banner"
          },
          {
            "id": "slayer-storefront-nitro-card",
            "name": "Nitro Shop Card"
          },
          {
            "id": "social-layer-storefront-popover",
            "name": "Storefront Promo Popover"
          }
        ]
      }
    ]
  },
  {
    "id": "collectibles",
    "name": "Collectibles Shop",
    "chunk": "348161",
    "groups": [
      {
        "title": "Single-SKU Surfaces",
        "stories": [
          {
            "id": "standalone-product-details-modal",
            "name": "Standalone Product Details Modal"
          }
        ]
      },
      {
        "title": "Shop Loading",
        "stories": [
          {
            "id": "shop-batched-sku-loader",
            "name": "Batched SKU Loader"
          },
          {
            "id": "shop-product-card",
            "name": "Product Card"
          },
          {
            "id": "shop-home-feed",
            "name": "Shop Home Feed"
          }
        ]
      },
      {
        "title": "Navigation",
        "stories": [
          {
            "id": "navigation-menu",
            "name": "Navigation Menu"
          }
        ]
      },
      {
        "title": "Promotions",
        "stories": [
          {
            "id": "promotion-progress-ring",
            "name": "Promotion Progress Ring"
          }
        ]
      }
    ]
  },
  {
    "id": "safety",
    "name": "Safety",
    "chunk": "637823",
    "groups": [
      {
        "title": "Obscured",
        "stories": [
          {
            "id": "obscured-surface",
            "name": "ObscuredSurface"
          }
        ]
      }
    ]
  },
  {
    "id": "core",
    "name": "Core",
    "chunk": "991710",
    "groups": [
      {
        "title": "Components",
        "stories": [
          {
            "id": "countdown-bar",
            "name": "Countdown Bar"
          },
          {
            "id": "countdown-ring",
            "name": "Countdown Ring"
          }
        ]
      }
    ]
  },
  {
    "id": "guild-space",
    "name": "Server Hub",
    "chunk": "324031",
    "groups": [
      {
        "title": "Server Hub Publishing",
        "stories": [
          {
            "id": "guild-space-draft-notice",
            "name": "Draft notice (publish)"
          }
        ]
      },
      {
        "title": "Server Hub Widget Framework",
        "stories": [
          {
            "id": "guild-space-widget-slot-image-text",
            "name": "WidgetSlot + ImageText"
          }
        ]
      },
      {
        "title": "Server Hub Gaming Leaderboard",
        "stories": [
          {
            "id": "guild-space-gaming-leaderboard",
            "name": "Gaming Leaderboard"
          }
        ]
      },
      {
        "title": "Server Hub Popular Music",
        "stories": [
          {
            "id": "guild-space-popular-music",
            "name": "Popular Music"
          }
        ]
      },
      {
        "title": "Server Hub Popular Games",
        "stories": [
          {
            "id": "guild-space-popular-games",
            "name": "Popular Games"
          }
        ]
      }
    ]
  },
  {
    "id": "ai-visual-identity",
    "name": "AI Visual Identity",
    "chunk": "833320",
    "groups": [
      {
        "title": "AILoader",
        "stories": [
          {
            "id": "ai-loader",
            "name": "AILoader"
          },
          {
            "id": "ai-loader-matrix",
            "name": "Sizes & Motion States"
          }
        ]
      },
      {
        "title": "AIBloom",
        "stories": [
          {
            "id": "ai-bloom",
            "name": "AIBloom"
          }
        ]
      },
      {
        "title": "AIShimmer",
        "stories": [
          {
            "id": "ai-shimmer",
            "name": "AIShimmer"
          }
        ]
      }
    ]
  },
  {
    "id": "sponsored-quest",
    "name": "Sponsored Quests",
    "chunk": "604193",
    "groups": [
      {
        "title": "Sponsored Quest Game Sheet",
        "stories": [
          {
            "id": "game-sheet",
            "name": "Game Sheet"
          }
        ]
      }
    ]
  },
  {
    "id": "native-surveys",
    "name": "Native Surveys",
    "chunk": "886645",
    "groups": [
      {
        "title": "Native surveys",
        "stories": [
          {
            "id": "survey-page",
            "name": "Survey page"
          }
        ]
      }
    ]
  }
];
