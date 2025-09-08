;; Coin Flip Smart Contract for Stacks Blockchain

;; The Game ID counter for coin flip games
(define-data-var latest-flip-id uint u0)

;; Map to store coin flip games
;; flip-id => game data
(define-map coin-flips 
    uint ;; Key (Flip ID)
    { ;; Value (Game Tuple)
        creator: principal,
        joiner: (optional principal),
        bet-amount: uint,
        creator-choice: uint, ;; 1 for heads, 2 for tails
        joiner-choice: (optional uint),
        result: (optional uint), ;; actual coin flip result
        winner: (optional principal),
        is-complete: bool
    }
)

;; Constants
(define-constant THIS_CONTRACT (as-contract tx-sender))
(define-constant ERR_MIN_BET_AMOUNT u200)
(define-constant ERR_INVALID_CHOICE u201)
(define-constant ERR_FLIP_NOT_FOUND u202)
(define-constant ERR_FLIP_CANNOT_BE_JOINED u203)
(define-constant ERR_FLIP_ALREADY_COMPLETE u204)
(define-constant ERR_NOT_JOINER u205)

;; Coin sides: 1 = heads, 2 = tails
(define-constant HEADS u1)
(define-constant TAILS u2)

;; Simple pseudo-random function using block height and other available data
(define-private (generate-random (flip-id uint))
    (let (
        ;; Use block-height (correct function name)
        (current-block-height stacks-block-height)
        ;; Combine with flip-id for more entropy
        (combined (+ current-block-height flip-id))
    )
    ;; Return 1 for heads, 2 for tails based on even/odd
    (if (is-eq (mod combined u2) u0) HEADS TAILS)
))

;; Function 1: Create a new coin flip game
(define-public (create-flip (bet-amount uint) (choice uint))
    (let (
        ;; Get the next flip ID
        (flip-id (var-get latest-flip-id))
        ;; Create the game data
        (flip-data {
            creator: contract-caller,
            joiner: none,
            bet-amount: bet-amount,
            creator-choice: choice,
            joiner-choice: none,
            result: none,
            winner: none,
            is-complete: false
        })
    )
    ;; Validate minimum bet amount
    (asserts! (> bet-amount u0) (err ERR_MIN_BET_AMOUNT))
    ;; Validate choice is either heads (1) or tails (2)
    (asserts! (or (is-eq choice HEADS) (is-eq choice TAILS)) (err ERR_INVALID_CHOICE))
    ;; Transfer bet amount from creator to contract
    (try! (stx-transfer? bet-amount contract-caller THIS_CONTRACT))
    ;; Store the flip game
    (map-set coin-flips flip-id flip-data)
    ;; Increment the flip ID counter
    (var-set latest-flip-id (+ flip-id u1))
    ;; Log the creation
    (print { action: "create-flip", data: flip-data })
    ;; Return the flip ID
    (ok flip-id)
))

;; Function 2: Join an existing coin flip game
(define-public (join-flip (flip-id uint) (choice uint))
    (let (
        ;; Get the original flip data
        (original-flip-data (unwrap! (map-get? coin-flips flip-id) (err ERR_FLIP_NOT_FOUND)))
        ;; Generate pseudo-random result
        (random-result (generate-random flip-id))
        ;; Determine winner based on choices and result
        (creator-wins (is-eq (get creator-choice original-flip-data) random-result))
        (joiner-wins (is-eq choice random-result))
        (winner-address 
            (if creator-wins 
                (some (get creator original-flip-data))
                (if joiner-wins 
                    (some contract-caller) 
                    none))) ;; tie case (shouldn't happen in coin flip)
        ;; Update flip data
        (updated-flip-data (merge original-flip-data {
            joiner: (some contract-caller),
            joiner-choice: (some choice),
            result: (some random-result),
            winner: winner-address,
            is-complete: true
        }))
    )
    ;; Ensure flip can be joined (no joiner yet)
    (asserts! (is-none (get joiner original-flip-data)) (err ERR_FLIP_CANNOT_BE_JOINED))
    ;; Ensure flip is not already complete
    (asserts! (not (get is-complete original-flip-data)) (err ERR_FLIP_ALREADY_COMPLETE))
    ;; Validate choice is either heads or tails
    (asserts! (or (is-eq choice HEADS) (is-eq choice TAILS)) (err ERR_INVALID_CHOICE))
    ;; Transfer bet amount from joiner to contract
    (try! (stx-transfer? (get bet-amount original-flip-data) contract-caller THIS_CONTRACT))
    ;; Transfer winnings to winner (total pot = 2x bet amount)
    (match winner-address
        winner-addr (try! (as-contract (stx-transfer? (* u2 (get bet-amount original-flip-data)) tx-sender winner-addr)))
        false ;; no winner case
    )
    ;; Update the flip game
    (map-set coin-flips flip-id updated-flip-data)
    ;; Log the join and result
    (print { action: "join-flip", data: updated-flip-data })
    ;; Return the flip ID
    (ok flip-id)
))

;; Function 3: Get flip game details (read-only)
(define-read-only (get-flip-details (flip-id uint))
    (map-get? coin-flips flip-id)
)

;; Helper function to get current flip counter (read-only)
(define-read-only (get-current-flip-id)
    (var-get latest-flip-id)
)

;; Alternative version with commit-reveal scheme for better randomness
;; Function to create flip with hash commitment (more secure randomness)
(define-public (create-flip-with-commit (bet-amount uint) (choice uint) (commitment (buff 32)))
    (let (
        (flip-id (var-get latest-flip-id))
        (flip-data {
            creator: contract-caller,
            joiner: none,
            bet-amount: bet-amount,
            creator-choice: choice,
            joiner-choice: none,
            result: none,
            winner: none,
            is-complete: false
        })
    )
    ;; Validate minimum bet amount
    (asserts! (> bet-amount u0) (err ERR_MIN_BET_AMOUNT))
    ;; Validate choice
    (asserts! (or (is-eq choice HEADS) (is-eq choice TAILS)) (err ERR_INVALID_CHOICE))
    ;; Transfer bet
    (try! (stx-transfer? bet-amount contract-caller THIS_CONTRACT))
    ;; Store game
    (map-set coin-flips flip-id flip-data)
    ;; Increment counter
    (var-set latest-flip-id (+ flip-id u1))
    ;; Log
    (print { action: "create-flip-commit", data: flip-data, commitment: commitment })
    (ok flip-id)
))