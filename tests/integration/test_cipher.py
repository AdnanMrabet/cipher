from gltest import get_contract_factory, create_account
from gltest.assertions import tx_execution_succeeded

VERDICTS = ("HIT", "WARM", "COLD")


def test_guess_consensus():
    factory = get_contract_factory("Cipher")
    contract = factory.deploy(args=[])

    # Pose a riddle (deterministic): the answer is sealed, only the clue is public.
    rc1 = contract.pose_riddle(
        args=["A red or green fruit, said to keep the doctor away.", "apple"]
    ).transact()
    assert tx_execution_succeeded(rc1)

    riddles = contract.get_riddles(args=[0]).call()
    assert len(riddles) == 1
    rid = riddles[0]["id"]
    assert riddles[0]["status"] == "OPEN"
    assert riddles[0]["answer"] == ""  # sealed while open

    # A solver guesses (the AI consensus write): rule HIT/WARM/COLD by proximity.
    solver = create_account()
    rc2 = contract.connect(solver).guess(args=[rid, "apple"]).transact()
    assert tx_execution_succeeded(rc2)

    riddle = contract.get_riddle(args=[rid]).call()
    assert int(riddle["attempts"]) == 1
    guesses = contract.get_guesses(args=[rid, 0]).call()
    assert len(guesses) == 1
    assert guesses[0]["verdict"] in VERDICTS
    # Deterministic branch: a true HIT cracks and reveals; otherwise it stays sealed.
    if riddle["status"] == "SOLVED":
        assert riddle["answer"] == "apple"
        assert riddle["solver"] != ""
    else:
        assert riddle["answer"] == ""
